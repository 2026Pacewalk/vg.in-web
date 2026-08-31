import type { Metadata } from 'next';
import { Icon } from '@/components/Icons';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';

export const metadata: Metadata = { title: 'Users' };

type Row = Profile & { invitations: { count: number }[] };

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const { data } = supabase
    ? await supabase
        .from('profiles')
        .select('*, invitations(count)')
        .order('created_at', { ascending: false })
    : { data: null };

  const rows = (data ?? []) as unknown as Row[];

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Users</h1>
          <p>{rows.length} registered {rows.length === 1 ? 'account' : 'accounts'}.</p>
        </div>
      </div>

      <section className="panel">
        {rows.length === 0 ? (
          <div className="empty">
            <Icon name="i-users" />
            <h3>No users yet</h3>
            <p>Accounts appear here as soon as couples sign up.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Invitations</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td className="table__strong">{u.full_name || '—'}</td>
                    <td>{u.email}</td>
                    <td className="table__muted">{u.phone || '—'}</td>
                    <td>
                      {u.role === 'admin'
                        ? <span className="badge badge--admin">Admin</span>
                        : <span className="table__muted">Couple</span>}
                    </td>
                    <td>{u.invitations?.[0]?.count ?? 0}</td>
                    <td className="table__muted">
                      {new Date(u.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="hint" style={{ marginTop: 'var(--sp-3)' }}>
          To promote someone to admin, run in the Supabase SQL editor:{' '}
          <code>update public.profiles set role = &apos;admin&apos; where email = &apos;…&apos;;</code>
        </p>
      </section>
    </>
  );
}
