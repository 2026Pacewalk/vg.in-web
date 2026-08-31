import { redirect } from 'next/navigation';
import '@/styles/app.css';
import { AppShell } from '@/components/app/AppShell';
import { LocalModeBanner } from '@/components/app/LocalModeBanner';
import type { NavGroup } from '@/components/app/AppNav';
import { getProfile } from '@/lib/supabase/server';

const GROUPS: NavGroup[] = [
  {
    heading: 'Admin',
    items: [
      { href: '/admin', label: 'Overview', icon: 'i-chart', exact: true },
      { href: '/admin/invites', label: 'Invitations', icon: 'i-grid' },
      { href: '/admin/users', label: 'Users', icon: 'i-users' },
      { href: '/admin/templates', label: 'Templates', icon: 'i-lotus' },
      { href: '/admin/orders', label: 'Orders', icon: 'i-rsvp' },
      { href: '/admin/enquiries', label: 'Enquiries', icon: 'i-mail' },
      { href: '/admin/music', label: 'Music', icon: 'i-music' },
    ],
  },
  {
    heading: 'Account',
    items: [{ href: '/dashboard', label: 'My invitations', icon: 'i-back' }],
  },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();

  // Middleware already guards this tree; this is the belt to that braces.
  if (!profile) redirect('/login');
  if (profile.role !== 'admin') redirect('/dashboard');

  return (
    <AppShell profile={profile} groups={GROUPS}>
      <LocalModeBanner />
      {children}
    </AppShell>
  );
}
