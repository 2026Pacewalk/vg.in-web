import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import path from 'node:path';
import type {
  EnquiryRow, InvitationRow, MusicTrackRow, InviteGroupRow, OrderRow, Profile, RsvpRow, TemplateRow,
} from '@/lib/types';

/**
 * A JSON-file database for local development.
 *
 * The real deployment runs on Supabase (Postgres + RLS). This exists so the
 * dashboards can be exercised on a machine with no Docker and no Postgres —
 * it is a test harness, not a production store. Everything lives in one file
 * that can be deleted and reseeded at will.
 */

const DB_DIR = path.join(process.cwd(), '.localdb');
const DB_FILE = path.join(DB_DIR, 'db.json');

export interface LocalUser {
  id: string;
  email: string;
  /** sha256(password + salt) — adequate for a throwaway local harness. */
  password_hash: string;
  created_at: string;
}

export interface LocalSession {
  token: string;
  user_id: string;
  created_at: string;
}

export interface Database {
  users: LocalUser[];
  sessions: LocalSession[];
  profiles: Profile[];
  templates: TemplateRow[];
  invitations: InvitationRow[];
  invite_groups: InviteGroupRow[];
  rsvps: RsvpRow[];
  orders: OrderRow[];
  enquiries: EnquiryRow[];
  music_tracks: MusicTrackRow[];
}

const EMPTY: Database = {
  users: [], sessions: [], profiles: [],
  templates: [], invitations: [], invite_groups: [], rsvps: [], orders: [], enquiries: [], music_tracks: [],
};

/** Fixed salt — this store never leaves the developer's machine. */
const SALT = 'videogiri-local-dev';

export function hashPassword(password: string): string {
  return createHash('sha256').update(password + SALT).digest('hex');
}

export const newId = () => randomUUID();

let cache: Database | null = null;
/**
 * Modification time and size of the file the cache was built from.
 *
 * Size alone is not enough: editing `2026-12-14` to `2026-12-15`, or `hi` to
 * `pa`, leaves the byte count identical, and the change would be silently
 * ignored until something else happened to resize the file.
 */
let cacheStamp = '';

const stampOf = (mtimeMs: number, size: number) => `${mtimeMs}:${size}`;

/** Read the database, re-reading from disk if the file changed. */
export function readDb(): Database {
  if (!existsSync(DB_FILE)) return { ...EMPTY };

  try {
    const { mtimeMs, size } = statSync(DB_FILE);
    const stamp = stampOf(mtimeMs, size);
    if (cache && stamp === cacheStamp) return cache;

    const parsed = JSON.parse(readFileSync(DB_FILE, 'utf8')) as Partial<Database>;
    cache = { ...EMPTY, ...parsed };
    cacheStamp = stamp;
    return cache;
  } catch {
    // A half-written file parses as garbage. Returning EMPTY here made every
    // invitation 404 for as long as the write took — a real symptom, chased
    // once already. Hold the last good copy instead; the stamp is left alone
    // so the next read tries the file again.
    if (cache) return cache;
    return { ...EMPTY };
  }
}

export function writeDb(db: Database): void {
  mkdirSync(DB_DIR, { recursive: true });

  // Write to a sibling file and rename it into place. Rename is atomic on the
  // same volume, so a concurrent reader sees either the whole previous file or
  // the whole new one — never the half-written middle.
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(db, null, 2));
  renameSync(tmp, DB_FILE);

  cache = db;
  // Stamp from what actually landed on disk, so the next read agrees.
  const { mtimeMs, size } = statSync(DB_FILE);
  cacheStamp = stampOf(mtimeMs, size);
}

/** Read, mutate, write — the only safe way to change anything. */
export function mutate<T>(fn: (db: Database) => T): T {
  const db = readDb();
  const result = fn(db);
  writeDb(db);
  return result;
}

export function dbExists(): boolean {
  return existsSync(DB_FILE);
}

export const DB_PATH = DB_FILE;
