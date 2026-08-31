import '@/styles/app.css';
import { AppShell } from '@/components/app/AppShell';
import { LocalModeBanner } from '@/components/app/LocalModeBanner';
import type { NavGroup } from '@/components/app/AppNav';
import { getProfile } from '@/lib/supabase/server';

const GROUPS: NavGroup[] = [
  {
    items: [
      { href: '/dashboard', label: 'My invitations', icon: 'i-grid', exact: true },
      { href: '/dashboard/new', label: 'Create new', icon: 'i-plus' },
      { href: '/dashboard/settings', label: 'Settings', icon: 'i-settings' },
    ],
  },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();

  const groups: NavGroup[] = [...GROUPS];
  if (profile?.role === 'admin') {
    groups.push({
      heading: 'Admin',
      items: [{ href: '/admin', label: 'Admin panel', icon: 'i-chart' }],
    });
  }

  return (
    <AppShell profile={profile} groups={groups}>
      <LocalModeBanner />
      {children}
    </AppShell>
  );
}
