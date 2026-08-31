import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { InviteEditor } from '@/components/app/InviteEditor';
import { isInvitationPaid } from '@/lib/orders';
import type { MusicTrackRow } from '@/lib/types';
import { createClient, getUser, isAdmin } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/supabase/config';
import type { InvitationRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit invitation' };

export default async function EditInvitePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) redirect('/setup');

  const { data } = await supabase
    .from('invitations')
    .select('*, templates(name)')
    .eq('id', id)
    .single();

  if (!data) notFound();

  // RLS allows reading any published invitation, so ownership must be checked
  // here or a couple could open someone else's invitation in the editor.
  const user = await getUser();
  const admin = await isAdmin();
  if (!user || (data.user_id !== user.id && !admin)) notFound();

  const invitation = data as unknown as InvitationRow & { templates: { name: string } | null };

  const paid = await isInvitationPaid(invitation.id);

  // The curated library. Read through the caller's own client, so the RLS
  // rule that hides retired tracks applies here too.
  const { data: musicData } = await supabase
    .from('music_tracks')
    .select('*')
    .order('sort_order', { ascending: true });

  return (
    <InviteEditor
      id={invitation.id}
      slug={invitation.slug}
      status={invitation.status}
      rsvpOpen={invitation.rsvp_open}
      templateName={invitation.templates?.name ?? 'Template'}
      siteUrl={SITE_URL}
      initial={invitation.content}
      paid={paid}
      plan={invitation.plan ?? 'royal'}
      music={(musicData ?? []) as MusicTrackRow[]}
    />
  );
}
