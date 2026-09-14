'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isInvitationPaid } from '@/lib/orders';
import { notifyPublished } from '@/lib/notify';
import { getTemplate } from '@/lib/templates';
import { OCCASION_COPY, templateOccasion } from '@/lib/occasions';
import { privateFrom } from '@/lib/expiry';
import { limitsFor, planName } from '@/lib/plans';
import type { InviteContent, InviteStatus } from '@/lib/types';

type Result = { ok: true } | { ok: false; error: string };

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

/** Short, unambiguous suffix so two "priya-arjun" links never collide. */
function suffix() {
  return Math.random().toString(36).slice(2, 7);
}

/**
 * Starts a new invitation from a template, seeded with that template's demo
 * content so the couple always has something complete to edit rather than a
 * blank form.
 */
export async function createInvitation(formData: FormData) {
  const templateSlug = String(formData.get('template') ?? '');
  const template = getTemplate(templateSlug);
  if (!template) return;

  const supabase = await createClient();
  if (!supabase) redirect('/setup');

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) redirect('/login');

  const { data: templateRow } = await supabase
    .from('templates')
    .select('id')
    .eq('slug', templateSlug)
    .single();

  if (!templateRow) {
    // Templates table has not been seeded yet.
    redirect('/dashboard?error=templates-missing');
  }

  const occasion = templateOccasion(template);
  const content: InviteContent = {
    ...template.demo,
    // Carried on the invitation itself, so its titles, share line and calendar
    // entries read right without looking the template up again.
    occasion,
    photos: [null, null, null, null, null, null],
  };

  const base = slugify(`${content.a}-${content.b}`) || OCCASION_COPY[occasion].slugFallback;

  const { data: created, error } = await supabase
    .from('invitations')
    .insert({
      user_id: user.id,
      template_id: templateRow.id,
      slug: `${base}-${suffix()}`,
      status: 'draft',
      content,
      theme: {},
      plan: template.priceInr >= 2499 ? 'royal' : 'signature',
    })
    .select('id')
    .single();

  if (error || !created) {
    redirect('/dashboard?error=create-failed');
  }

  revalidatePath('/dashboard');
  redirect(`/dashboard/invites/${created.id}`);
}

/** Saves the whole content blob from the editor. */
export async function saveInvitation(
  id: string,
  content: InviteContent,
): Promise<Result> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { data: current } = await supabase
    .from('invitations')
    .select('plan, status, content')
    .eq('id', id)
    .single();
  const row = current as { plan: string; status: InviteStatus; content: InviteContent } | null;
  if (!row) return { ok: false, error: 'Not found.' };

  // Plan limits only stop growth. An invitation already over its plan's
  // limit (older rows, or a design whose sample has more) keeps what it has
  // and can still be edited and saved; it just cannot add more.
  const limits = limitsFor(row.plan);
  const events = content.events?.length ?? 0;
  if (events > limits.maxEvents && events > (row.content.events?.length ?? 0)) {
    return {
      ok: false,
      error: `${planName(row.plan)} includes up to ${limits.maxEvents} ceremonies. Upgrade to Royal for unlimited ceremonies, or remove one to save.`,
    };
  }
  const photoCount = (c: InviteContent | undefined) => (c?.photos ?? []).filter(Boolean).length;
  const photos = photoCount(content);
  if (photos > limits.maxPhotos && photos > photoCount(row.content)) {
    return {
      ok: false,
      error: `${planName(row.plan)} includes up to ${limits.maxPhotos} gallery photos. Upgrade to Royal for more, or remove one to save.`,
    };
  }

  const patch: Record<string, unknown> = { content };
  // A live invitation's private date follows its dates, so editing a ceremony
  // after publishing does not leave the old expiry behind.
  if (row.status === 'published') {
    const until = privateFrom(content);
    patch.expires_at = until ? until.toISOString() : null;
  }

  const { error } = await supabase
    .from('invitations')
    .update(patch)
    .eq('id', id);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/invites/${id}`);
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function setStatus(id: string, status: InviteStatus): Promise<Result> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  // Going live is the paid moment. Everything before it — building, editing,
  // previewing, sharing a preview link — stays free, so a couple can see
  // exactly what they are buying before they buy it.
  if (status === 'published' && !(await isInvitationPaid(id))) {
    return {
      ok: false,
      error: 'Please complete payment before publishing. Your invitation is saved.',
    };
  }

  const patch: Record<string, unknown> = { status };
  if (status === 'published') {
    patch.published_at = new Date().toISOString();

    // The link goes private PRIVATE_AFTER_DAYS after the last ceremony ends.
    const { data: current } = await supabase
      .from('invitations')
      .select('content')
      .eq('id', id)
      .single();
    const content = (current as { content: InviteContent } | null)?.content;
    const until = content ? privateFrom(content) : null;
    patch.expires_at = until ? until.toISOString() : null;
  }

  const { error } = await supabase.from('invitations').update(patch).eq('id', id);
  if (error) return { ok: false, error: error.message };

  if (status === 'published') void notifyPublished(id).catch(() => {});

  revalidatePath(`/dashboard/invites/${id}`);
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function setRsvpOpen(id: string, open: boolean): Promise<Result> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { error } = await supabase.from('invitations').update({ rsvp_open: open }).eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/invites/${id}`);
  return { ok: true };
}

/** Changing the public link. Rejects duplicates rather than silently failing. */
export async function setSlug(id: string, rawSlug: string): Promise<Result> {
  const slug = slugify(rawSlug);
  if (slug.length < 3) return { ok: false, error: 'Link must be at least 3 characters.' };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { error } = await supabase.from('invitations').update({ slug }).eq('id', id);

  if (error) {
    return {
      ok: false,
      error: error.code === '23505' ? 'That link is already taken.' : error.message,
    };
  }

  revalidatePath(`/dashboard/invites/${id}`);
  return { ok: true };
}

export async function deleteInvitation(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  if (!id) return;

  const supabase = await createClient();
  if (!supabase) redirect('/setup');

  await supabase.from('invitations').delete().eq('id', id);

  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect('/setup');

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect('/login');

  await supabase
    .from('profiles')
    .update({
      full_name: String(formData.get('full_name') ?? '').trim(),
      phone: String(formData.get('phone') ?? '').trim(),
    })
    .eq('id', userData.user.id);

  revalidatePath('/dashboard/settings');
}

// ---------------------------------------------------------------------------
// Guest segments
//
// The point of these is that a couple can send the office one link and the
// family another. Office colleagues see the reception only; family sees the
// whole week. Every RSVP records the group it arrived through, so the
// per-ceremony headcount is measured rather than guessed.
// ---------------------------------------------------------------------------

/** Owner check — server actions are a public entry point, so never skip it. */
async function assertOwnsInvitation(invitationId: string): Promise<Result | null> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return { ok: false, error: 'Not signed in.' };

  const { data } = await supabase
    .from('invitations')
    .select('user_id')
    .eq('id', invitationId)
    .single();

  if (!data || (data as { user_id: string }).user_id !== user.id) {
    return { ok: false, error: 'Not found.' };
  }
  return null;
}

/** The plan stored on an invitation, for the feature checks below. */
async function invitationPlan(invitationId: string): Promise<string | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from('invitations')
    .select('plan')
    .eq('id', invitationId)
    .single();
  return (data as { plan: string } | null)?.plan ?? null;
}

export async function createGroup(
  invitationId: string,
  name: string,
  events: string[],
): Promise<Result> {
  const denied = await assertOwnsInvitation(invitationId);
  if (denied) return denied;

  // Editing or removing an existing segment stays allowed on any plan; only
  // creating new ones is a Royal feature.
  if (!limitsFor(await invitationPlan(invitationId)).guestGroups) {
    return { ok: false, error: 'Separate guest links are part of Royal. Upgrade to Royal to add segments.' };
  }

  const clean = name.trim();
  if (clean.length < 2) return { ok: false, error: 'Give the group a name.' };

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { error } = await supabase.from('invite_groups').insert({
    invitation_id: invitationId,
    name: clean,
    slug: `${slugify(clean) || 'guests'}-${suffix().slice(0, 4)}`,
    events,
    note: null,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/invites/${invitationId}/guests`);
  return { ok: true };
}

export async function updateGroup(
  invitationId: string,
  groupId: string,
  fields: { name?: string; events?: string[]; note?: string | null },
): Promise<Result> {
  const denied = await assertOwnsInvitation(invitationId);
  if (denied) return denied;

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { error } = await supabase.from('invite_groups').update(fields).eq('id', groupId);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/invites/${invitationId}/guests`);
  return { ok: true };
}

export async function deleteGroup(invitationId: string, groupId: string): Promise<Result> {
  const denied = await assertOwnsInvitation(invitationId);
  if (denied) return denied;

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { error } = await supabase.from('invite_groups').delete().eq('id', groupId);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/invites/${invitationId}/guests`);
  return { ok: true };
}

/** Empty string clears the passcode. */
export async function setPasscode(invitationId: string, passcode: string): Promise<Result> {
  const denied = await assertOwnsInvitation(invitationId);
  if (denied) return denied;

  const value = passcode.trim();
  // Removing a passcode is always allowed; setting one is a Royal feature.
  if (value && !limitsFor(await invitationPlan(invitationId)).passcode) {
    return { ok: false, error: 'Passcode protection is part of Royal. Upgrade to Royal to set one.' };
  }
  if (value && value.length < 4) {
    return { ok: false, error: 'Use at least 4 characters, or leave it blank.' };
  }

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { error } = await supabase
    .from('invitations')
    .update({ passcode: value || null })
    .eq('id', invitationId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/invites/${invitationId}/guests`);
  return { ok: true };
}

/**
 * Shows or hides one guest's message on the public wishes wall.
 *
 * Nothing a guest writes appears on the invitation until the couple ticks it
 * here. Defaulting to hidden is the point: an RSVP note is written to the
 * couple, not to the whole family group.
 */
export async function setWishVisible(
  invitationId: string,
  rsvpId: string,
  visible: boolean,
): Promise<Result> {
  const denied = await assertOwnsInvitation(invitationId);
  if (denied) return denied;

  const supabase = await createClient();
  if (!supabase) return { ok: false, error: 'Not configured.' };

  const { error } = await supabase
    .from('rsvps')
    .update({ is_public: visible })
    .eq('id', rsvpId);

  if (error) return { ok: false, error: error.message };

  revalidatePath(`/dashboard/invites/${invitationId}/rsvps`);
  return { ok: true };
}
