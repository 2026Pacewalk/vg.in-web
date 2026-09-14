import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Icon } from '@/components/Icons';
import { ExportCsvButton } from '@/components/app/ExportCsvButton';
import { WishToggle } from '@/components/app/WishToggle';
import { limitsFor } from '@/lib/plans';
import { createClient, getUser, isAdmin } from '@/lib/supabase/server';
import type { InvitationRow, RsvpRow } from '@/lib/types';

export const metadata: Metadata = { title: 'RSVPs' };

export default async function RsvpsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) redirect('/setup');

  const { data: invite } = await supabase
    .from('invitations')
    .select('id, slug, content, rsvp_open, user_id, view_count, plan')
    .eq('id', id)
    .single();

  if (!invite) notFound();

  // RLS permits reading published invitations, so confirm ownership before
  // showing the guest list.
  const user = await getUser();
  const admin = await isAdmin();
  if (!user || ((invite as { user_id: string }).user_id !== user.id && !admin)) notFound();

  const invitation = invite as Pick<InvitationRow, 'id' | 'slug' | 'content' | 'rsvp_open' | 'plan'>;
  // CSV export is a Royal feature. It is built in the browser from the rows
  // below, so there is no separate route to guard — hiding it is the check.
  const canExport = limitsFor(invitation.plan).csvExport;

  const { data: rsvpData } = await supabase
    .from('rsvps')
    .select('*')
    .eq('invitation_id', id)
    .order('created_at', { ascending: false });

  const rsvps = (rsvpData ?? []) as RsvpRow[];

  const attending = rsvps.filter((r) => r.attending === 'yes');
  const declined = rsvps.filter((r) => r.attending === 'no');
  const headcount = attending.reduce((sum, r) => sum + (r.guests || 0), 0);

  // A simple funnel. Views are counted per page load, so treat them as a
  // reach signal rather than unique people.
  const views = (invite as { view_count?: number }).view_count ?? 0;
  const peak = Math.max(views, rsvps.length, attending.length, headcount, 1);
  const funnel: [string, number][] = [
    ['Opened', views],
    ['Responded', rsvps.length],
    ['Attending', attending.length],
    ['Headcount', headcount],
  ];

  // How many are coming to each ceremony — measured, not estimated.
  const perCeremony = invitation.content.events.map((ev) => {
    const going = attending.filter((r) => r.events.includes(ev.name));
    return {
      name: ev.name,
      people: going.reduce((sum, r) => sum + (r.guests || 0), 0),
    };
  });
  const ceremonyPeak = Math.max(1, ...perCeremony.map((c) => c.people));

  return (
    <>
      <div className="app-head">
        <div>
          <h1>RSVPs</h1>
          <p>
            {invitation.content.a} &amp; {invitation.content.b} ·{' '}
            {invitation.rsvp_open ? 'accepting responses' : 'responses closed'}
          </p>
        </div>
        <div className="row-actions">
          <Link className="btn btn--ghost btn--sm" href={`/dashboard/invites/${id}`}>
            <Icon name="i-back" width={14} height={14} />
            Back to editor
          </Link>
          {canExport ? (
            <ExportCsvButton
              rows={rsvps}
              filename={`rsvps-${invitation.slug}.csv`}
            />
          ) : (
            <Link
              className="btn btn--ghost btn--sm"
              href={`/dashboard/invites/${id}#purchase`}
              title="CSV export is part of Royal"
            >
              <Icon name="i-download" width={14} height={14} />
              Export CSV · Royal
            </Link>
          )}
        </div>
      </div>

      <div className="stats" style={{ marginBottom: 'var(--sp-4)' }}>
        <div className="stat">
          <span className="stat__label"><Icon name="i-rsvp" />Responses</span>
          <span className="stat__value">{rsvps.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-check" />Attending</span>
          <span className="stat__value">{attending.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-users" />Total headcount</span>
          <span className="stat__value">{headcount}</span>
          <span className="stat__hint">Including accompanying guests</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-mail" />Declined</span>
          <span className="stat__value">{declined.length}</span>
        </div>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>How it is going</h2>
        </div>
        <div className="funnel">
          {funnel.map(([label, value]) => (
            <div className="funnel__row" key={label}>
              <span className="funnel__label">{label}</span>
              <span className="funnel__bar">
                <span
                  className="funnel__fill"
                  style={{ width: `${Math.round((value / peak) * 100)}%` }}
                />
              </span>
              <span className="funnel__val">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {perCeremony.length > 0 && (
        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>Guests per ceremony</h2>
              <p>Counted from the ceremonies each guest ticked — tell your caterer this.</p>
            </div>
          </div>
          <div className="funnel">
            {perCeremony.map((c) => (
              <div className="funnel__row" key={c.name}>
                <span className="funnel__label">{c.name}</span>
                <span className="funnel__bar">
                  <span
                    className="funnel__fill"
                    style={{ width: `${Math.round((c.people / ceremonyPeak) * 100)}%` }}
                  />
                </span>
                <span className="funnel__val">{c.people}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        {rsvps.length === 0 ? (
          <div className="empty">
            <Icon name="i-rsvp" />
            <h3>No responses yet</h3>
            <p>
              Share your invitation link and responses will appear here the moment guests reply.
            </p>
            <Link className="btn btn--ghost btn--sm" href={`/dashboard/invites/${id}`}>
              Back to editor
            </Link>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Attending</th>
                  <th>Guests</th>
                  <th>Ceremonies</th>
                  <th>Message</th>
                  <th>On invitation</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {rsvps.map((r) => (
                  <tr key={r.id}>
                    <td className="table__strong">{r.name}</td>
                    <td>{r.phone || <span className="table__muted">—</span>}</td>
                    <td>{r.email || <span className="table__muted">—</span>}</td>
                    <td>
                      <span className={`badge badge--${r.attending}`}>
                        {r.attending === 'yes' ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>{r.guests}</td>
                    <td className="table__muted">
                      {r.events.length ? r.events.join(', ') : '—'}
                    </td>
                    <td className="table__muted" style={{ maxWidth: 260 }}>
                      {r.message || '—'}
                    </td>
                    <td>
                      {r.message
                        ? <WishToggle invitationId={id} rsvpId={r.id} initial={r.is_public} />
                        : <span className="table__muted">—</span>}
                    </td>
                    <td className="table__muted">
                      {new Date(r.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
