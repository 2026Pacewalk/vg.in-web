import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/supabase/server';
import { updateProfile } from '@/lib/actions/invitations';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Settings</h1>
          <p>Your account details. We use these to reach you about your invitation.</p>
        </div>
      </div>

      <section className="panel" style={{ maxWidth: 560 }}>
        <div className="panel__head">
          <h2>Your details</h2>
        </div>

        <form action={updateProfile} style={{ display: 'grid', gap: 'var(--sp-3)' }}>
          <div className="field">
            <label htmlFor="full_name">Your names</label>
            <input
              id="full_name"
              name="full_name"
              defaultValue={profile.full_name ?? ''}
              placeholder="Siya &amp; Kabir"
            />
          </div>

          <div className="field">
            <label htmlFor="phone">WhatsApp number</label>
            <input id="phone" name="phone" type="tel" defaultValue={profile.phone ?? ''} placeholder="+91 " />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" defaultValue={profile.email ?? ''} disabled />
            <p className="hint">
              Email is tied to your login and cannot be changed here. Contact us if you need it
              moved.
            </p>
          </div>

          <div>
            <button className="btn btn--sm" type="submit">Save changes</button>
          </div>
        </form>
      </section>

      <section className="panel" style={{ maxWidth: 560 }}>
        <div className="panel__head">
          <h2>Account</h2>
        </div>
        <p className="hint">
          Role: <strong>{profile.role === 'admin' ? 'Administrator' : 'Couple'}</strong>
          <br />
          Member since{' '}
          {new Date(profile.created_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </section>
    </>
  );
}
