import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { createClient } from '@/lib/supabase/server';
import type { InvitationRow, OrderRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Admin overview' };

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [users, invites, published, rsvps, orders, recent] = supabase
    ? await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('invitations').select('id', { count: 'exact', head: true }),
        supabase.from('invitations').select('id', { count: 'exact', head: true }).eq('status', 'published'),
        supabase.from('rsvps').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('amount_inr, status').eq('status', 'paid'),
        supabase
          .from('invitations')
          .select('id, slug, status, created_at, content, profiles(email)')
          .order('created_at', { ascending: false })
          .limit(8),
      ])
    : [null, null, null, null, null, null];

  const paidOrders = (orders?.data ?? []) as Pick<OrderRow, 'amount_inr' | 'status'>[];
  const revenue = paidOrders.reduce((sum, o) => sum + (o.amount_inr || 0), 0);

  const recentInvites = (recent?.data ?? []) as unknown as (Pick<
    InvitationRow,
    'id' | 'slug' | 'status' | 'created_at' | 'content'
  > & { profiles: { email: string | null } | null })[];

  const TILES: [string, string, string | number, string?][] = [
    ['i-users', 'Users', users?.count ?? 0],
    ['i-grid', 'Invitations', invites?.count ?? 0],
    ['i-eye', 'Published', published?.count ?? 0, 'Live and shareable'],
    ['i-rsvp', 'RSVPs collected', rsvps?.count ?? 0],
    ['i-chart', 'Revenue', inr(revenue), 'Paid orders only'],
  ];

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Overview</h1>
          <p>Everything happening across VideoGiri invitations.</p>
        </div>
      </div>

      <div className="stats" style={{ marginBottom: 'var(--sp-4)' }}>
        {TILES.map(([icon, label, value, hint]) => (
          <div className="stat" key={label}>
            <span className="stat__label">
              <Icon name={icon} />
              {label}
            </span>
            <span className="stat__value">{value}</span>
            {hint && <span className="stat__hint">{hint}</span>}
          </div>
        ))}
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>Latest invitations</h2>
          <Link className="btn btn--ghost btn--sm" href="/admin/invites">
            View all
          </Link>
        </div>

        {recentInvites.length === 0 ? (
          <div className="empty">
            <Icon name="i-grid" />
            <h3>Nothing yet</h3>
            <p>Invitations created by couples will appear here.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Couple</th>
                  <th>Account</th>
                  <th>Status</th>
                  <th>Link</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {recentInvites.map((inv) => (
                  <tr key={inv.id}>
                    <td className="table__strong">
                      {inv.content?.a} &amp; {inv.content?.b}
                    </td>
                    <td className="table__muted">{inv.profiles?.email ?? '—'}</td>
                    <td>
                      <span className={`badge badge--${inv.status}`}>{inv.status}</span>
                    </td>
                    <td className="table__muted">/i/{inv.slug}</td>
                    <td className="table__muted">
                      {new Date(inv.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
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
