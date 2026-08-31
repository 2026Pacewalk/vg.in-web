import { hashPassword, mutate, newId, readDb, type Database } from './store';
import type { Profile } from '@/lib/types';

/**
 * A minimal stand-in for the Supabase client, backed by the local JSON store.
 *
 * It implements only the query shapes this app actually uses — select with
 * embedded relations, eq / order / limit / single, insert, update, delete,
 * head counts, and the auth calls. It is not a general PostgREST client.
 *
 * Crucially it also emulates the row-level security policies, so local testing
 * behaves like production: a couple sees only their own invitations, guests can
 * only insert RSVPs against published invitations, and admins see everything.
 */

type Row = Record<string, unknown>;
type Result<T> = { data: T; error: { message: string; code?: string } | null; count?: number };

interface Ctx {
  db: Database;
  userId: string | null;
  isAdmin: boolean;
}

/** Parse "id, slug, templates(name), rsvps(count)" into columns + relations. */
function parseSelect(sel: string) {
  const columns: string[] = [];
  const relations: { table: string; fields: string[] }[] = [];

  let depth = 0;
  let token = '';
  const push = () => {
    const t = token.trim();
    token = '';
    if (!t) return;
    const m = t.match(/^(\w+)\((.*)\)$/s);
    if (m) relations.push({ table: m[1], fields: m[2].split(',').map((f) => f.trim()) });
    else columns.push(t);
  };

  for (const ch of sel) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) push();
    else token += ch;
  }
  push();
  return { columns, relations };
}

function pick(row: Row, columns: string[]): Row {
  if (columns.includes('*') || columns.length === 0) return { ...row };
  const out: Row = {};
  for (const c of columns) if (c in row) out[c] = row[c];
  return out;
}

/** Attach embedded relations the way PostgREST would. */
function embed(table: string, row: Row, relations: { table: string; fields: string[] }[], ctx: Ctx): Row {
  const out = { ...row };

  for (const rel of relations) {
    if (rel.table === 'templates') {
      const t = ctx.db.templates.find((x) => x.id === row.template_id);
      out.templates = t ? pick(t as unknown as Row, rel.fields) : null;
    } else if (rel.table === 'profiles') {
      const p = ctx.db.profiles.find((x) => x.id === row.user_id);
      out.profiles = p ? pick(p as unknown as Row, rel.fields) : null;
    } else if (rel.table === 'invitations') {
      if (rel.fields.includes('count')) {
        // to-many count, e.g. profiles -> invitations(count)
        const n = ctx.db.invitations.filter((i) => i.user_id === row.id).length;
        out.invitations = [{ count: n }];
      } else {
        const i = ctx.db.invitations.find((x) => x.id === row.invitation_id);
        out.invitations = i ? pick(i as unknown as Row, rel.fields) : null;
      }
    } else if (rel.table === 'invite_groups') {
      const groups = ctx.db.invite_groups.filter((g) => g.invitation_id === row.id);
      out.invite_groups = rel.fields.includes('count')
        ? [{ count: groups.length }]
        : groups.map((g) => pick(g as unknown as Row, rel.fields));
    } else if (rel.table === 'rsvps') {
      const n = ctx.db.rsvps.filter((r) => r.invitation_id === row.id).length;
      out.rsvps = [{ count: n }];
    }
  }

  void table;
  return out;
}

/**
 * The row-level security policies, restated. Keeping these here means local
 * testing surfaces the same "why can't I see that?" behaviour as production.
 */
function visible(table: string, rows: Row[], ctx: Ctx): Row[] {
  if (ctx.isAdmin) return rows;

  switch (table) {
    case 'profiles':
      return rows.filter((r) => r.id === ctx.userId);
    case 'invitations':
      return rows.filter((r) => r.user_id === ctx.userId || r.status === 'published');
    case 'invite_groups': {
      // Readable when the parent invitation is readable.
      const readable = new Set(
        ctx.db.invitations
          .filter((i) => i.user_id === ctx.userId || i.status === 'published')
          .map((i) => i.id),
      );
      return rows.filter((r) => readable.has(r.invitation_id as string));
    }
    case 'rsvps': {
      const mine = new Set(
        ctx.db.invitations.filter((i) => i.user_id === ctx.userId).map((i) => i.id),
      );
      // Published invitations expose the blessings the couple approved — this
      // mirrors the "rsvps public wishes" policy in supabase/schema.sql.
      const published = new Set(
        ctx.db.invitations.filter((i) => i.status === 'published').map((i) => i.id),
      );
      return rows.filter(
        (r) =>
          mine.has(r.invitation_id as string) ||
          (r.is_public === true && published.has(r.invitation_id as string)),
      );
    }
    case 'orders':
      return rows.filter((r) => r.user_id === ctx.userId);
    case 'templates':
      return rows.filter((r) => r.is_active !== false);
    case 'music_tracks':
      // Every couple browses the library; only staff curate it. The write
      // side is guarded separately, below.
      return rows.filter((r) => r.is_active !== false);
    case 'enquiries':
      // Sales leads. Anyone may write one (the public contact form); only the
      // studio may read them back. `ctx.isAdmin` returned early above, so
      // reaching here means the caller is not staff.
      return [];
    default:
      return rows;
  }
}

class Query implements PromiseLike<Result<unknown>> {
  private filters: [string, unknown][] = [];
  private sel = '*';
  private relations: { table: string; fields: string[] }[] = [];
  private columns: string[] = ['*'];
  private orderBy: { col: string; asc: boolean } | null = null;
  private max: number | null = null;
  private wantSingle = false;
  private headOnly = false;
  private wantCount = false;

  private mode: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payload: Row | null = null;

  constructor(private table: string, private ctx: Ctx) {}

  select(sel = '*', opts?: { count?: string; head?: boolean }) {
    this.sel = sel;
    const parsed = parseSelect(sel);
    this.columns = parsed.columns;
    this.relations = parsed.relations;
    if (opts?.head) this.headOnly = true;
    if (opts?.count) this.wantCount = true;
    return this;
  }

  eq(col: string, val: unknown) { this.filters.push([col, val]); return this; }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orderBy = { col, asc: opts?.ascending !== false };
    return this;
  }
  limit(n: number) { this.max = n; return this; }
  single() { this.wantSingle = true; return this; }

  insert(payload: Row) { this.mode = 'insert'; this.payload = payload; return this; }
  update(payload: Row) { this.mode = 'update'; this.payload = payload; return this; }
  delete() { this.mode = 'delete'; return this; }

  private table_(db: Database): Row[] {
    return (db as unknown as Record<string, Row[]>)[this.table] ?? [];
  }

  private matches(row: Row) {
    return this.filters.every(([c, v]) => row[c] === v);
  }

  /**
   * Does the signed-in user own this row? Invitations carry `user_id`
   * directly; a guest segment inherits ownership from its invitation.
   */
  private ownsRow(db: Database, row: Row): boolean {
    if (!this.ctx.userId) return false;
    if (typeof row.user_id === 'string') return row.user_id === this.ctx.userId;
    if (typeof row.invitation_id === 'string') {
      const parent = db.invitations.find((i) => i.id === row.invitation_id);
      return parent?.user_id === this.ctx.userId;
    }
    return false;
  }

  private run(): Result<unknown> {
    const now = new Date().toISOString();

    // ---- writes ----------------------------------------------------------
    if (this.mode === 'insert') {
      const row: Row = {
        id: newId(),
        created_at: now,
        updated_at: now,
        ...this.payload,
      };

      // RLS: the music library is curated by staff only. Without this any
      // signed-in couple could add a track to everyone else's chooser.
      if (this.table === 'music_tracks' && !this.ctx.isAdmin) {
        return {
          data: null,
          error: { message: 'new row violates row-level security policy', code: '42501' },
        };
      }

      // RLS: a guest may only add an RSVP to a published, open invitation.
      if (this.table === 'rsvps') {
        const inv = this.ctx.db.invitations.find((i) => i.id === row.invitation_id);
        if (!inv || inv.status !== 'published' || !inv.rsvp_open) {
          return { data: null, error: { message: 'row violates row-level security policy' } };
        }
      }

      mutate((db) => { this.table_(db).push(row); });
      const shaped = pick(row, this.columns);
      return { data: this.wantSingle ? shaped : [shaped], error: null };
    }

    if (this.mode === 'update') {
      let updated: Row | null = null;
      // Two different refusals. Reporting a permission denial as a slug clash
      // sends you hunting for a naming bug that is not there.
      let clashed = false;
      let forbidden = false;

      mutate((db) => {
        for (const row of this.table_(db)) {
          if (!this.matches(row)) continue;

          // RLS. Orders are writable only by the service role, mirroring the
          // "orders admin update" policy — a couple must not be able to mark
          // their own order paid.
          const ownerOnly = this.table === 'invitations' || this.table === 'invite_groups';
          const adminOnly = this.table === 'orders' || this.table === 'music_tracks';
          if (!this.ctx.isAdmin && adminOnly) {
            forbidden = true;
            continue;
          }
          if (ownerOnly && !this.ctx.isAdmin && !this.ownsRow(db, row)) {
            forbidden = true;
            continue;
          }

          // slug is unique
          if (this.table === 'invitations' && this.payload?.slug) {
            const clash = this.table_(db).some(
              (r) => r.slug === this.payload!.slug && r.id !== row.id,
            );
            if (clash) { clashed = true; continue; }
          }
          Object.assign(row, this.payload, { updated_at: now });
          updated = row;
        }
      });

      if (!updated && forbidden) {
        return {
          data: null,
          error: {
            message: 'new row violates row-level security policy',
            code: '42501',
          },
        };
      }
      if (!updated && clashed) {
        return {
          data: null,
          error: { message: 'duplicate key value violates unique constraint', code: '23505' },
        };
      }
      return { data: updated, error: null };
    }

    if (this.mode === 'delete') {
      mutate((db) => {
        const rows = this.table_(db);
        for (let i = rows.length - 1; i >= 0; i--) {
          if (!this.matches(rows[i])) continue;
          if (this.table === 'invitations') {
            if (!this.ctx.isAdmin && rows[i].user_id !== this.ctx.userId) continue;
            // cascade
            db.rsvps = db.rsvps.filter((r) => r.invitation_id !== rows[i].id);
          }
          rows.splice(i, 1);
        }
      });
      return { data: null, error: null };
    }

    // ---- reads -----------------------------------------------------------
    let rows = visible(this.table, this.table_(this.ctx.db), this.ctx).filter((r) => this.matches(r));

    if (this.orderBy) {
      const { col, asc } = this.orderBy;
      rows = [...rows].sort((a, b) => {
        const x = a[col] as string | number;
        const y = b[col] as string | number;
        if (x === y) return 0;
        return (x > y ? 1 : -1) * (asc ? 1 : -1);
      });
    }

    const count = rows.length;
    if (this.max !== null) rows = rows.slice(0, this.max);

    if (this.headOnly) return { data: null, error: null, count };

    const shaped = rows.map((r) => embed(this.table, pick(r, this.columns), this.relations, this.ctx));

    if (this.wantSingle) {
      if (shaped.length === 0) {
        return { data: null, error: { message: 'No rows found', code: 'PGRST116' } };
      }
      return { data: shaped[0], error: null, count };
    }
    return { data: shaped, error: null, count };
  }

  then<A, B = never>(
    onfulfilled?: ((v: Result<unknown>) => A | PromiseLike<A>) | null,
    onrejected?: ((r: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    let out: Result<unknown>;
    try {
      out = this.run();
    } catch (e) {
      out = { data: null, error: { message: e instanceof Error ? e.message : 'local db error' } };
    }
    return Promise.resolve(out).then(onfulfilled, onrejected);
  }
}

export interface LocalClientOptions {
  sessionToken: string | null;
  /**
   * Bypass row-level rules, mirroring the Supabase service role. Only for
   * server code that has already decided the caller may do this — payment
   * verification, webhooks, admin tooling.
   */
  privileged?: boolean;
}

export function createLocalClient({ sessionToken, privileged = false }: LocalClientOptions) {
  const db = readDb();
  const session = sessionToken ? db.sessions.find((s) => s.token === sessionToken) : null;
  const userId = session?.user_id ?? null;
  const profile = userId ? db.profiles.find((p) => p.id === userId) : null;

  const ctx: Ctx = { db, userId, isAdmin: privileged || profile?.role === 'admin' };

  return {
    /** Marks this as the local harness, so callers can show a dev banner. */
    __local: true as const,

    from(table: string) {
      return new Query(table, ctx);
    },

    rpc(fn: string, args: Record<string, unknown>) {
      if (fn === 'increment_view') {
        mutate((d) => {
          const inv = d.invitations.find(
            (i) => i.slug === args.invite_slug && i.status === 'published',
          );
          if (inv) inv.view_count = (inv.view_count ?? 0) + 1;
        });
      }
      return Promise.resolve({ data: null, error: null });
    },

    auth: {
      async getUser() {
        const u = userId ? db.users.find((x) => x.id === userId) : null;
        if (!u) return { data: { user: null }, error: { message: 'no session' } };
        return { data: { user: { id: u.id, email: u.email } }, error: null };
      },

      async signOut() {
        if (sessionToken) {
          mutate((d) => { d.sessions = d.sessions.filter((s) => s.token !== sessionToken); });
        }
        return { error: null };
      },

      // Browser-side sign-in/up go through /api/local-auth; these exist so any
      // server-side call has a sane shape rather than throwing.
      async signInWithPassword() {
        return { data: { session: null }, error: { message: 'Use /api/local-auth/signin' } };
      },
      async signUp() {
        return { data: { session: null }, error: { message: 'Use /api/local-auth/signup' } };
      },
      async exchangeCodeForSession() {
        return { error: { message: 'not applicable locally' } };
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Auth helpers used by the local API routes
// ---------------------------------------------------------------------------

export function localSignIn(email: string, password: string): { token: string } | { error: string } {
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
  if (!user || user.password_hash !== hashPassword(password)) {
    return { error: 'Invalid login credentials' };
  }
  const token = newId();
  mutate((d) => {
    d.sessions.push({ token, user_id: user.id, created_at: new Date().toISOString() });
  });
  return { token };
}

export function localSignUp(
  email: string,
  password: string,
  fullName: string,
  phone: string,
): { token: string } | { error: string } {
  const clean = email.toLowerCase().trim();
  const db = readDb();
  if (db.users.some((u) => u.email.toLowerCase() === clean)) {
    return { error: 'An account with this email already exists' };
  }

  const id = newId();
  const now = new Date().toISOString();
  const token = newId();

  mutate((d) => {
    d.users.push({ id, email: clean, password_hash: hashPassword(password), created_at: now });
    // mirrors the handle_new_user trigger
    d.profiles.push({
      id, email: clean, full_name: fullName, phone,
      role: 'user', created_at: now, updated_at: now,
    } as Profile);
    d.sessions.push({ token, user_id: id, created_at: now });
  });

  return { token };
}
