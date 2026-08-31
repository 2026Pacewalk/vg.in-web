import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { AppNav, type NavGroup } from './AppNav';
import type { Profile } from '@/lib/types';

export function AppShell({
  profile,
  groups,
  children,
}: {
  profile: Profile | null;
  groups: NavGroup[];
  children: React.ReactNode;
}) {
  const name = profile?.full_name?.trim() || profile?.email?.split('@')[0] || 'Guest';

  return (
    <div className="app">
      <aside className="app-side">
        <Link className="brand" href="/">
          <span className="brand__mark">
            Video<em>Giri</em>
          </span>
        </Link>

        <AppNav groups={groups} />

        <div className="app-side__foot">
          <p className="app-user">
            {name}
            <span>{profile?.role === 'admin' ? 'Administrator' : profile?.email}</span>
          </p>
          <form action="/auth/signout" method="post">
            <button className="app-signout" type="submit">
              <Icon name="i-logout" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="app-main">{children}</div>
    </div>
  );
}
