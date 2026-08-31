import type { Metadata } from 'next';
import Link from 'next/link';
import '@/styles/auth.css';
import { isSupabaseConfigured, useLocalDb } from '@/lib/supabase/config';

export const metadata: Metadata = { title: 'Finish setup' };

/**
 * Shown when someone reaches /dashboard or /admin before Supabase keys exist.
 * The public site works without them; accounts and RSVP storage do not.
 */
export default function SetupPage() {
  return (
    <div className="setup-wrap">
      <div className="setup-card">
        <span className="eyebrow">Setup</span>
        <h1 style={{ marginTop: 'var(--sp-3)' }}>
          {isSupabaseConfigured
            ? 'Supabase is connected'
            : 'Connect Supabase to switch the dashboards on'}
        </h1>

        {isSupabaseConfigured ? (
          <>
            <p>
              Your keys are in place. If you are still being sent here, sign in again — your
              session may have expired.
            </p>
            <div style={{ display: 'flex', gap: 'var(--sp-3)', marginTop: 'var(--sp-5)', flexWrap: 'wrap' }}>
              <Link className="btn" href="/login">Sign in</Link>
              <Link className="btn btn--ghost" href="/">Back to site</Link>
            </div>
          </>
        ) : (
          <>
            {useLocalDb ? (
              <p>
                The dashboards are currently running on the <strong>local JSON database</strong>,
                so you can sign in with the seeded dummy accounts right now — run{' '}
                <code>npm run seed:local</code> and see the README for the logins. Connect
                Supabase when you are ready for real accounts and hosted data.
              </p>
            ) : (
              <p>
                The marketing site and every template preview already work. Accounts, the editor,
                RSVP storage and the admin panel need a database — that takes about five minutes.
              </p>
            )}

            <ol className="setup-steps">
              <li className="setup-step">
                <h3>Create a Supabase project</h3>
                <p>
                  Go to <code>supabase.com</code>, create a free project, and choose a region
                  close to your users — Mumbai (ap-south-1) for India.
                </p>
              </li>
              <li className="setup-step">
                <h3>Run the schema</h3>
                <p>
                  Open <strong>SQL Editor → New query</strong>, paste the contents of{' '}
                  <code>supabase/schema.sql</code> from this project, and run it. It creates the
                  tables, row-level security policies and the photo storage bucket.
                </p>
              </li>
              <li className="setup-step">
                <h3>Add your keys</h3>
                <p>
                  Copy <code>.env.example</code> to <code>.env.local</code> and fill in the three
                  values from <strong>Project Settings → API</strong>:
                </p>
                <code className="code-block">
                  {`NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...`}
                </code>
              </li>
              <li className="setup-step">
                <h3>Restart, sign up, become admin</h3>
                <p>
                  Restart the dev server and create your account. Then run this once in the SQL
                  editor to unlock <code>/admin</code>:
                </p>
                <code className="code-block">
                  {`update public.profiles set role = 'admin'
where email = 'you@example.com';`}
                </code>
              </li>
              <li className="setup-step">
                <h3>Seed the templates</h3>
                <p>
                  Run <code>supabase/seed.sql</code> to load the eight designs into the templates
                  table so you can price and retire them from the admin panel.
                </p>
              </li>
            </ol>

            <div style={{ display: 'flex', gap: 'var(--sp-3)', flexWrap: 'wrap' }}>
              <Link className="btn" href="/">Back to site</Link>
              <Link className="btn btn--ghost" href="/templates">Browse templates</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
