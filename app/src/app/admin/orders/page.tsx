import type { Metadata } from 'next';
import { Icon } from '@/components/Icons';
import { createClient } from '@/lib/supabase/server';
import type { OrderRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Orders' };

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

type Row = OrderRow & {
  profiles: { email: string | null } | null;
  invitations: { slug: string } | null;
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const { data } = supabase
    ? await supabase
        .from('orders')
        .select('*, profiles(email), invitations(slug)')
        .order('created_at', { ascending: false })
    : { data: null };

  const rows = (data ?? []) as unknown as Row[];
  const paid = rows.filter((r) => r.status === 'paid');
  const revenue = paid.reduce((sum, r) => sum + r.amount_inr, 0);

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Orders</h1>
          <p>Payments recorded against invitations.</p>
        </div>
      </div>

      <div className="stats" style={{ marginBottom: 'var(--sp-4)' }}>
        <div className="stat">
          <span className="stat__label"><Icon name="i-rsvp" />Orders</span>
          <span className="stat__value">{rows.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-check" />Paid</span>
          <span className="stat__value">{paid.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-chart" />Revenue</span>
          <span className="stat__value">{inr(revenue)}</span>
        </div>
      </div>

      <section className="panel">
        {rows.length === 0 ? (
          <div className="empty">
            <Icon name="i-rsvp" />
            <h3>No orders yet</h3>
            <p>
              Payments are not wired up yet. Once Razorpay checkout is connected, every order will
              be recorded here with its status and reference.
            </p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Invitation</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Reference</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td className="table__strong">{o.profiles?.email ?? '—'}</td>
                    <td className="table__muted">{o.invitations?.slug ?? '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{o.plan}</td>
                    <td>{inr(o.amount_inr)}</td>
                    <td>
                      <span className={`badge badge--${o.status === 'paid' ? 'paid' : 'pending'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="table__muted">{o.provider_ref ?? '—'}</td>
                    <td className="table__muted">
                      {new Date(o.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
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
