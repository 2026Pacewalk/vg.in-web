import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Icon } from '@/components/Icons';
import { GuestGroups } from '@/components/app/GuestGroups';
import { limitsFor } from '@/lib/plans';
import { createClient, getUser, isAdmin } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/supabase/config';
import type { InvitationRow, InviteGroupRow, RsvpRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Guest segments' };

export default async function GuestsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) redirect('/setup');

  const { data } = await supabase
    .from('invitations')
    .select('id, slug, content, passcode, user_id, plan')
    .eq('id', id)
    .single();

  if (!data) notFound();

  // RLS permits reading any published invitation, so confirm ownership here.
  const user = await getUser();
  const admin = await isAdmin();
  const invitation = data as unknown as Pick<
    InvitationRow, 'id' | 'slug' | 'content' | 'passcode' | 'user_id' | 'plan'
  >;
  const limits = limitsFor(invitation.plan);
  if (!user || (invitation.user_id !== user.id && !admin)) notFound();

  const { data: groupData } = await supabase
    .from('invite_groups')
    .select('*')
    .eq('invitation_id', id)
    .order('created_at', { ascending: true });

  const groups = (groupData ?? []) as unknown as InviteGroupRow[];

  const { data: rsvpData } = await supabase
    .from('rsvps')
    .select('*')
    .eq('invitation_id', id);

  const rsvps = (rsvpData ?? []) as RsvpRow[];

  // Responses and headcount per segment; `__none` is the main link.
  const counts: Record<string, { responses: number; heads: number }> = {};
  for (const r of rsvps) {
    const key = r.group_id ?? '__none';
    counts[key] ??= { responses: 0, heads: 0 };
    counts[key].responses += 1;
    if (r.attending === 'yes') counts[key].heads += r.guests || 0;
  }

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Guest segments</h1>
          <p>{invitation.content.a} &amp; {invitation.content.b}</p>
        </div>
        <div className="row-actions">
          <Link className="btn btn--ghost btn--sm" href={`/dashboard/invites/${id}`}>
            <Icon name="i-back" width={14} height={14} />
            Back to editor
          </Link>
          <Link className="btn btn--ghost btn--sm" href={`/dashboard/invites/${id}/rsvps`}>
            RSVPs
          </Link>
        </div>
      </div>

      <GuestGroups
        invitationId={invitation.id}
        inviteSlug={invitation.slug}
        siteUrl={SITE_URL}
        events={invitation.content.events}
        groups={groups}
        counts={counts}
        passcode={invitation.passcode}
        canAddGroups={limits.guestGroups}
        canSetPasscode={limits.passcode}
      />
    </>
  );
}
