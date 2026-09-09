import { redirect } from 'next/navigation';
import '@/styles/app.css';
import { AppShell } from '@/components/app/AppShell';
import { LocalModeBanner } from '@/components/app/LocalModeBanner';
import type { NavGroup } from '@/components/app/AppNav';
import { createClient, getProfile, getUser } from '@/lib/supabase/server';

const ADMIN_GROUP: NavGroup = {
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
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();

  // Middleware already guards this tree; this is the belt to that braces.
  if (!profile) redirect('/login');
  if (profile.role !== 'admin') redirect('/dashboard');

  // "My invitations" is a couple's screen, and studio staff are not getting
  // married — on a clean admin account it led to an empty page inviting the
  // administrator to plan their own wedding. It is still shown to an admin who
  // genuinely owns an invitation, because nothing stops the studio's own family
  // having one, and without the link they would have no way back to it.
  const supabase = await createClient();
  const user = await getUser();
  const { count } = supabase && user
    ? await supabase
        .from('invitations')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
    : { count: 0 };

  const groups: NavGroup[] = [ADMIN_GROUP];
  if ((count ?? 0) > 0) {
    groups.push({
      heading: 'Account',
      items: [{ href: '/dashboard', label: 'My invitations', icon: 'i-back' }],
    });
  }

  return (
    <AppShell profile={profile} groups={groups}>
      <LocalModeBanner />
      {children}
    </AppShell>
  );
}
