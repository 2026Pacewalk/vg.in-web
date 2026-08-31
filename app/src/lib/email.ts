import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

/**
 * Outbound email.
 *
 * One provider (Resend) plus a development transport that appends to a file,
 * so the whole notification path can be exercised locally without keys and
 * without accidentally emailing a real guest from a dev machine.
 */

const RESEND_API_KEY = process.env.RESEND_API_KEY ?? '';
const MAIL_FROM = process.env.MAIL_FROM ?? 'VideoGiri <invites@videogiri.com>';
const REPLY_TO = process.env.MAIL_REPLY_TO ?? '';

export const isEmailConfigured = Boolean(RESEND_API_KEY);

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export type SendResult =
  | { ok: true; transport: 'resend' | 'file'; id?: string }
  | { ok: false; error: string };

const DEV_LOG = path.join(process.cwd(), '.localdb', 'outbox.log');

async function sendViaFile(mail: Mail): Promise<SendResult> {
  await mkdir(path.dirname(DEV_LOG), { recursive: true });
  const entry =
    [
      '='.repeat(72),
      `date:    ${new Date().toISOString()}`,
      `to:      ${mail.to}`,
      `subject: ${mail.subject}`,
      mail.replyTo ? `reply-to: ${mail.replyTo}` : '',
      '-'.repeat(72),
      mail.text,
      '',
    ]
      .filter(Boolean)
      .join('\n') + '\n';

  await appendFile(DEV_LOG, entry, 'utf8');
  return { ok: true, transport: 'file' };
}

async function sendViaResend(mail: Mail): Promise<SendResult> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      reply_to: mail.replyTo || REPLY_TO || undefined,
    }),
  });

  if (!res.ok) {
    return { ok: false, error: `Resend ${res.status}: ${(await res.text()).slice(0, 200)}` };
  }
  const data = (await res.json()) as { id?: string };
  return { ok: true, transport: 'resend', id: data.id };
}

/** Sends one message. Never throws — the caller is usually mid-request. */
export async function sendMail(mail: Mail): Promise<SendResult> {
  if (!mail.to || !mail.to.includes('@')) {
    return { ok: false, error: 'No valid recipient.' };
  }
  try {
    return isEmailConfigured ? await sendViaResend(mail) : await sendViaFile(mail);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Send failed.' };
  }
}

/** Minimal HTML escaping — guest names and messages are untrusted input. */
export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Wraps body HTML in a plain, client-safe shell. */
export function layout(heading: string, bodyHtml: string): string {
  return `<!doctype html>
<html><body style="margin:0;padding:24px;background:#faf7f2;font-family:Georgia,'Times New Roman',serif;color:#2c2118">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#fffdfa;border:1px solid #e9dfd0;border-radius:10px">
    <tr><td style="padding:28px">
      <p style="margin:0 0 4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#8a1b33">VideoGiri</p>
      <h1 style="margin:0 0 18px;font-size:21px;font-weight:normal;line-height:1.35">${heading}</h1>
      ${bodyHtml}
    </td></tr>
  </table>
  <p style="max-width:520px;margin:14px auto 0;font-size:11px;color:#9a8f83;text-align:center">
    Sent by VideoGiri because you have an invitation with us.
  </p>
</body></html>`;
}
