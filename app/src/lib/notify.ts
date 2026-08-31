import { createPrivilegedClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/supabase/config';
import { esc, layout, sendMail } from '@/lib/email';
import type { InvitationRow, Profile } from '@/lib/types';

/**
 * Notifications the couple actually wants: someone replied.
 *
 * Everything here is best-effort. A guest pressing "send" must never see an
 * error because a mail provider was slow — the RSVP is already saved by the
 * time any of this runs.
 */

export interface RsvpNotice {
  invitationId: string;
  name: string;
  phone: string | null;
  attending: 'yes' | 'no';
  guests: number;
  events: string[];
  message: string | null;
}

/** Digits only, with the Indian country code assumed for 10-digit numbers. */
function waNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return '91' + digits;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

export async function notifyCoupleOfRsvp(rsvp: RsvpNotice): Promise<void> {
  const db = await createPrivilegedClient();
  if (!db) return;

  const { data: inviteData } = await db
    .from('invitations')
    .select('id, slug, user_id, content')
    .eq('id', rsvp.invitationId)
    .single();

  const invitation = inviteData as Pick<
    InvitationRow,
    'id' | 'slug' | 'user_id' | 'content'
  > | null;
  if (!invitation) return;

  // The couple can switch these off per invitation.
  if (invitation.content.notifyRsvp === false) return;

  const { data: profileData } = await db
    .from('profiles')
    .select('email, full_name')
    .eq('id', invitation.user_id)
    .single();

  const profile = profileData as Pick<Profile, 'email' | 'full_name'> | null;
  if (!profile?.email) return;

  const yes = rsvp.attending === 'yes';
  const headcount = yes ? rsvp.guests : 0;
  const dashboard = `${SITE_URL}/dashboard/invites/${invitation.id}/rsvps`;
  const wa = rsvp.phone ? waNumber(rsvp.phone) : null;

  const subject = yes
    ? `${rsvp.name} is coming${headcount > 1 ? ` (${headcount} guests)` : ''}`
    : `${rsvp.name} cannot make it`;

  const lines = [
    yes
      ? `${rsvp.name} has accepted your invitation.`
      : `${rsvp.name} has sent their regrets.`,
    '',
    `Guests:     ${headcount}`,
    rsvp.events.length ? `Ceremonies: ${rsvp.events.join(', ')}` : '',
    rsvp.phone ? `Phone:      ${rsvp.phone}` : '',
    rsvp.message ? `\nTheir message:\n"${rsvp.message}"` : '',
    '',
    `See every response: ${dashboard}`,
  ].filter((l) => l !== '');

  const html = layout(
    yes ? `${esc(rsvp.name)} is coming` : `${esc(rsvp.name)} sent regrets`,
    `
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-family:system-ui,sans-serif;font-size:14px;color:#4a3f35">
      <tr><td style="padding:4px 0;width:110px;color:#9a8f83">Guests</td><td style="padding:4px 0">${headcount}</td></tr>
      ${rsvp.events.length ? `<tr><td style="padding:4px 0;color:#9a8f83;vertical-align:top">Ceremonies</td><td style="padding:4px 0">${esc(rsvp.events.join(', '))}</td></tr>` : ''}
      ${rsvp.phone ? `<tr><td style="padding:4px 0;color:#9a8f83">Phone</td><td style="padding:4px 0">${esc(rsvp.phone)}</td></tr>` : ''}
    </table>
    ${
      rsvp.message
        ? `<p style="margin:18px 0 0;padding:12px 14px;background:#faf7f2;border-left:2px solid #c8a951;font-style:italic">${esc(rsvp.message)}</p>`
        : ''
    }
    <p style="margin:22px 0 0">
      <a href="${dashboard}" style="display:inline-block;padding:10px 18px;background:#8a1b33;color:#fff;text-decoration:none;border-radius:4px;font-family:system-ui,sans-serif;font-size:14px">See all responses</a>
      ${
        wa
          ? `<a href="https://wa.me/${wa}" style="display:inline-block;margin-left:8px;padding:10px 18px;border:1px solid #e9dfd0;color:#8a1b33;text-decoration:none;border-radius:4px;font-family:system-ui,sans-serif;font-size:14px">Reply on WhatsApp</a>`
          : ''
      }
    </p>`,
  );

  await sendMail({
    to: profile.email,
    subject,
    html,
    text: lines.join('\n'),
  });
}

/**
 * Tells the couple their invitation is live, with the link ready to forward.
 * Sent once, at publish.
 */
export async function notifyPublished(invitationId: string): Promise<void> {
  const db = await createPrivilegedClient();
  if (!db) return;

  const { data } = await db
    .from('invitations')
    .select('id, slug, user_id, content')
    .eq('id', invitationId)
    .single();

  const invitation = data as Pick<InvitationRow, 'id' | 'slug' | 'user_id' | 'content'> | null;
  if (!invitation) return;

  const { data: profileData } = await db
    .from('profiles')
    .select('email')
    .eq('id', invitation.user_id)
    .single();

  const email = (profileData as { email?: string } | null)?.email;
  if (!email) return;

  const url = `${SITE_URL}/i/${invitation.slug}`;
  const couple = `${invitation.content.a} & ${invitation.content.b}`;

  await sendMail({
    to: email,
    subject: 'Your invitation is live',
    html: layout(
      'Your invitation is live',
      `<p style="margin:0 0 16px;font-family:system-ui,sans-serif;font-size:14px;color:#4a3f35">
         ${esc(couple)} — your invitation is published and ready to share.
       </p>
       <p style="margin:0 0 20px;padding:12px 14px;background:#faf7f2;font-family:ui-monospace,monospace;font-size:13px;word-break:break-all">${esc(url)}</p>
       <p style="margin:0;font-family:system-ui,sans-serif;font-size:13px;color:#9a8f83">
         Forward that link on WhatsApp — the preview card shows your names and date.
       </p>`,
    ),
    text: `${couple} — your invitation is live.\n\n${url}\n\nForward that link on WhatsApp; the preview card shows your names and date.`,
  });
}
