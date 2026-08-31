import type { Metadata } from 'next';
import { Icon } from '@/components/Icons';
import { createClient } from '@/lib/supabase/server';
import type { InvitationRow } from '@/lib/types';

export const metadata: Metadata = { title: 'All invitations' };

type Row = Pick<InvitationRow, 'id' | 'slug' | 'status' | 'plan' | 'view_count' | 'created_at' | 'content'> & {
  profiles: { email: string | null; full_name: string | null } | null;
  templates: { name: string } | null;
  rsvps: { count: number }[];
};

export default async function AdminInvitesPage() {
  const supabase = await createClient();

  const { data } = supabase
    ? await supabase
        .from('invitations')
        .select(
          'id, slug, status, plan, view_count, created_at, content, profiles(email, full_name), templates(name), rsvps(count)',
        )
        .order('created_at', { ascending: false })
    : { data: null };

  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Invitations</h1>
          <p>{rows.length} total across all accounts.</p>
        </div>
      </div>

      <section className="panel">
        {rows.length === 0 ? (
          <div className="empty">
            <Icon name="i-grid" />
            <h3>No invitations yet</h3>
            <p>Once couples start creating invitations they will be listed here.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Couple</th>
                  <th>Owner</th>
                  <th>Template</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>RSVPs</th>
                  <th>Views</th>
                  <th>Link</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="table__strong">{r.content?.a} &amp; {r.content?.b}</td>
                    <td className="table__muted">{r.profiles?.email ?? '—'}</td>
                    <td>{r.templates?.name ?? '—'}</td>
                    <td style={{ textTransform: 'capitalize' }}>{r.plan}</td>
                    <td><span className={`badge badge--${r.status}`}>{r.status}</span></td>
                    <td>{r.rsvps?.[0]?.count ?? 0}</td>
                    <td>{r.view_count}</td>
                    <td>
                      {r.status === 'published' ? (
                        <a href={`/i/${r.slug}`} target="_blank" rel="noopener noreferrer" className="table__muted">
                          /i/{r.slug}
                        </a>
                      ) : (
                        <span className="table__muted">/i/{r.slug}</span>
                      )}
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
