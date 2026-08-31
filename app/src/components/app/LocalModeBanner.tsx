import { useLocalDb } from '@/lib/supabase/config';

/**
 * Makes it unmistakable that the dashboards are running against the local JSON
 * store rather than a real project. Renders nothing once Supabase is connected.
 */
export function LocalModeBanner() {
  if (!useLocalDb) return null;

  return (
    <p className="local-banner">
      <strong>Local test database</strong> — accounts and data live in{' '}
      <code>.localdb/db.json</code> on this machine only. Reset any time with{' '}
      <code>npm run seed:local</code>.
    </p>
  );
}
