import { cookies } from 'next/headers';
import { createClient, getUser, isAdmin } from '@/lib/supabase/server';
import { isPastPrivateDate } from '@/lib/expiry';
import type { InvitationRow, InviteGroupRow, RsvpRow } from '@/lib/types';

export interface LoadedInvitation {
  invitation: InvitationRow;
  templateSlug: string;
  /** Present when the guest arrived through a segment link. */
  group: InviteGroupRow | null;
  /** True when a passcode is set and this guest has not entered it. */
  locked: boolean;
  /** True once the celebration ended more than PRIVATE_AFTER_DAYS ago. */
  expired: boolean;
  /** Messages the couple has approved for the public wishes wall. */
  wishes: Pick<RsvpRow, 'id' | 'name' | 'message'>[];
}

/**
 * Loads a published invitation, optionally narrowed to one guest segment.
 *
 * When a group is given, the ceremonies are filtered to that group's list —
 * so a colleague opening the office link sees the reception and nothing else.
 * The filtering happens here, server-side, rather than by hiding rows in CSS:
 * the events a guest is not invited to never reach their browser.
 */
export async function loadInvitation(
  slug: string,
  groupSlug?: string,
): Promise<LoadedInvitation | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('invitations')
    .select('*, templates(slug)')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (!data) return null;

  const { templates, ...row } = data as unknown as InvitationRow & {
    templates: { slug: string } | null;
  };
  const invitation = row as InvitationRow;

  // Measured on the whole celebration, before a segment narrows the events —
  // otherwise the office link would go private before the family's.
  const expired = isPastPrivateDate(invitation.content);

  // ---- guest segment ------------------------------------------------------
  let group: InviteGroupRow | null = null;
  if (groupSlug) {
    const { data: g } = await supabase
      .from('invite_groups')
      .select('*')
      .eq('invitation_id', invitation.id)
      .eq('slug', groupSlug)
      .single();

    group = (g as InviteGroupRow) ?? null;
    if (!group) return null; // a bad segment link is a 404, not the full invite

    if (group.events.length > 0) {
      const allowed = new Set(group.events);
      invitation.content = {
        ...invitation.content,
        events: invitation.content.events.filter((e) => allowed.has(e.name)),
      };
    }
  }

  // ---- passcode -----------------------------------------------------------
  let locked = false;
  if (invitation.passcode) {
    const jar = await cookies();
    locked = jar.get(`vg_inv_${invitation.id}`)?.value !== 'ok';
  }

  // Approved blessings. Skipped entirely while locked — a passcode should
  // not be bypassable by reading the wishes.
  let wishes: Pick<RsvpRow, 'id' | 'name' | 'message'>[] = [];
  if (!locked) {
    const { data: w } = await supabase
      .from('rsvps')
      .select('id, name, message, is_public')
      .eq('invitation_id', invitation.id)
      .order('created_at', { ascending: false });

    wishes = ((w ?? []) as unknown as (RsvpRow & { is_public: boolean })[])
      .filter((r) => r.is_public && r.message)
      .slice(0, 12)
      .map(({ id, name, message }) => ({ id, name, message }));
  }

  return {
    invitation,
    templateSlug: templates?.slug ?? 'royal-lotus',
    group,
    locked,
    expired,
    wishes,
  };
}

/**
 * Whether this viewer should get the "celebration has passed" page. The couple
 * and the studio keep seeing the invitation; everyone else does not. The
 * session lookups only run once an invitation has actually gone private.
 */
export async function hiddenAfterCelebration(loaded: LoadedInvitation): Promise<boolean> {
  if (!loaded.expired) return false;
  const user = await getUser();
  if (user && user.id === loaded.invitation.user_id) return false;
  return !(await isAdmin());
}

/** Best-effort view counter. Never block rendering on it. */
export async function countView(slug: string) {
  const supabase = await createClient();
  void supabase?.rpc('increment_view', { invite_slug: slug });
}
