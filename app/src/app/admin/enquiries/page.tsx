import type { Metadata } from 'next';
import { Icon } from '@/components/Icons';
import { EnquiryRow } from '@/components/app/EnquiryRow';
import { createPrivilegedClient, isAdmin } from '@/lib/supabase/server';
import type { EnquiryRow as Enquiry } from '@/lib/types';

export const metadata: Metadata = { title: 'Enquiries' };

export default async function AdminEnquiriesPage() {
  // The layout already gates /admin, but this page reaches for the privileged
  // client, so it re-establishes staff status rather than assuming it.
  const staff = await isAdmin();
  const db = staff ? await createPrivilegedClient() : null;

  const { data } = db
    ? await db.from('enquiries').select('*').order('created_at', { ascending: false })
    : { data: null };

  const rows = (data ?? []) as Enquiry[];
  const count = (s: Enquiry['status']) => rows.filter((r) => r.status === s).length;

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Enquiries</h1>
          <p>Everyone who filled the contact form, whether or not they went on to WhatsApp.</p>
        </div>
      </div>

      <div className="stats" style={{ marginBottom: 'var(--sp-4)' }}>
        <div className="stat">
          <span className="stat__label"><Icon name="i-mail" />Total</span>
          <span className="stat__value">{rows.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-rsvp" />New</span>
          <span className="stat__value">{count('new')}</span>
          <span className="stat__hint">Not yet contacted</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-check" />Won</span>
          <span className="stat__value">{count('won')}</span>
        </div>
        <div className="stat">
          <span className="stat__label"><Icon name="i-chart" />Conversion</span>
          <span className="stat__value">
            {rows.length ? Math.round((count('won') / rows.length) * 100) + '%' : '—'}
          </span>
        </div>
      </div>

      <section className="panel">
        {rows.length === 0 ? (
          <div className="empty">
            <Icon name="i-mail" />
            <h3>No enquiries yet</h3>
            <p>Messages from the contact form will appear here as they arrive.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Wedding</th>
                  <th>Template</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => (
                  <EnquiryRow key={e.id} enquiry={e} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
