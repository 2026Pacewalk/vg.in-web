import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { createClient, getUser } from '@/lib/supabase/server';
import { getTemplate } from '@/lib/templates';
import { SITE_URL } from '@/lib/supabase/config';
import type { InvitationRow } from '@/lib/types';

export const metadata: Metadata = { title: 'My invitations' };

interface Row extends InvitationRow {
  templates: { slug: string; name: string } | null;
  rsvps: { count: number }[];
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const user = await getUser();

  // Scope to the signed-in user explicitly. RLS also permits reading any
  // *published* invitation — guests need that — so relying on RLS alone would
  // list other couples' published invitations here.
  const { data } = supabase && user
    ? await supabase
        .from('invitations')
        .select('*, templates(slug, name), rsvps(count)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
    : { data: null };

  const invitations = (data ?? []) as unknown as Row[];

  return (
    <>
      <div className="app-head">
        <div>
          <h1>My invitations</h1>
          <p>Create, edit and publish your wedding invitation websites.</p>
        </div>
        <Link className="btn btn--sm" href="/dashboard/new">
          <Icon name="i-plus" width={14} height={14} />
          New invitation
        </Link>
      </div>

      {error === 'templates-missing' && (
        <p className="form-error" style={{ marginBottom: 'var(--sp-4)' }}>
          The templates table is empty. Run <code>supabase/seed.sql</code> in the Supabase SQL
          editor, then try again.
        </p>
      )}
      {error === 'create-failed' && (
        <p className="form-error" style={{ marginBottom: 'var(--sp-4)' }}>
          We could not create that invitation. Please try again.
        </p>
      )}

      {invitations.length === 0 ? (
        <div className="panel">
          <div className="empty">
            <Icon name="i-lotus" />
            <h3>No invitations yet</h3>
            <p>
              Pick a design and we will fill it with sample content you can edit — names,
              ceremonies, venues, photographs and your RSVP form.
            </p>
            <Link className="btn" href="/dashboard/new">Choose a template</Link>
          </div>
        </div>
      ) : (
        <div className="inv-cards-grid">
          {invitations.map((inv) => {
            const tpl = getTemplate(inv.templates?.slug ?? '');
                    const rsvpCount = inv.rsvps?.[0]?.count ?? 0;

            return (
              <article className="inv-card-item" key={inv.id}>
                <div className="inv-card-item__top" style={{ background: tpl?.card.bg ?? '#4A0D1D', color: tpl?.card.ink ?? '#F3E3BE' }}>
                  <div>
                    <p className="inv-card-item__names">
                      {inv.content.a} &amp; {inv.content.b}
                    </p>
                    <p className="inv-card-item__date">{inv.content.stamp}</p>
                  </div>
                </div>

                <div className="inv-card-item__body">
                  <div className="inv-card-item__row">
                    <span className={`badge badge--${inv.status}`}>{inv.status}</span>
                    <span className="table__muted">
                      {rsvpCount} {rsvpCount === 1 ? 'RSVP' : 'RSVPs'}
                    </span>
                  </div>

                  <p className="table__muted">{inv.templates?.name ?? tpl?.name}</p>

                  {inv.status === 'published' && (
                    <p className="inv-card-item__link">{`${SITE_URL}/i/${inv.slug}`}</p>
                  )}

                  <div className="inv-card-item__actions">
                    <Link className="btn btn--sm" href={`/dashboard/invites/${inv.id}`}>
                      Edit
                    </Link>
                    <Link
                      className="btn btn--ghost btn--sm"
                      href={`/dashboard/invites/${inv.id}/guests`}
                    >
                      Guests
                    </Link>
                    <Link
                      className="btn btn--ghost btn--sm"
                      href={`/dashboard/invites/${inv.id}/rsvps`}
                    >
                      RSVPs
                    </Link>
                    {inv.status === 'published' && (
                      <a
                        className="btn btn--ghost btn--sm"
                        href={`/i/${inv.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
