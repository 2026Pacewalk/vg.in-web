import { NextResponse } from 'next/server';
import { createPrivilegedClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/supabase/config';
import { esc, layout, sendMail } from '@/lib/email';
import { CONTACT } from '@/lib/types';

export const runtime = 'nodejs';

const MAX = { name: 120, phone: 32, email: 160, message: 2000, misc: 80 };

const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

/** Digits only, assuming India for a bare 10-digit number. */
const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 ? '91' + d : d;
};

/**
 * Public endpoint: an enquiry from the contact form.
 *
 * The form still hands off to WhatsApp afterwards, because that is where these
 * conversations actually happen — but the lead is written down first. Someone
 * who filled the form and then never pressed send in WhatsApp used to vanish
 * without trace.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const name = clip(body.name, MAX.name);
  const phone = clip(body.phone, MAX.phone);
  const email = clip(body.email, MAX.email);

  if (!name) return NextResponse.json({ error: 'Please tell us your name.' }, { status: 400 });
  if (!phone) return NextResponse.json({ error: 'Please leave a phone number.' }, { status: 400 });

  // Writing an enquiry is a public action, so it goes through the service role
  // rather than the caller's session — there is no session to speak of.
  const db = await createPrivilegedClient();
  if (!db) return NextResponse.json({ error: 'Not configured.' }, { status: 503 });

  const enquiry = {
    name,
    phone,
    email: email || null,
    wedding_date: clip(body.date, MAX.misc) || null,
    template: clip(body.template, MAX.misc) || null,
    plan: clip(body.plan, MAX.misc) || null,
    message: clip(body.message, MAX.message) || null,
    status: 'new' as const,
    notes: null,
    source: clip(body.source, MAX.misc) || null,
  };

  const { error } = await db.from('enquiries').insert(enquiry);
  if (error) {
    return NextResponse.json({ error: 'Could not save your enquiry.' }, { status: 500 });
  }

  const rows: [string, string | null][] = [
    ['Phone', phone],
    ['Email', email || null],
    ['Date', enquiry.wedding_date],
    ['Template', enquiry.template],
    ['Plan', enquiry.plan],
  ];

  // Tell the studio. Best-effort: the lead is already recorded, and the
  // person is about to be handed to WhatsApp either way.
  void sendMail({
    to: CONTACT.email,
    subject: `New enquiry — ${name}`,
    replyTo: email || undefined,
    html: layout(
      `New enquiry from ${esc(name)}`,
      `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-family:system-ui,sans-serif;font-size:14px;color:#4a3f35">
         ${rows
           .filter(([, v]) => v)
           .map(
             ([k, v]) =>
               `<tr><td style="padding:4px 0;width:110px;color:#9a8f83">${k}</td><td style="padding:4px 0">${esc(v as string)}</td></tr>`,
           )
           .join('')}
       </table>
       ${enquiry.message ? `<p style="margin:18px 0 0;padding:12px 14px;background:#faf7f2;border-left:2px solid #c8a951">${esc(enquiry.message)}</p>` : ''}
       <p style="margin:22px 0 0">
         <a href="https://wa.me/${waNumber(phone)}" style="display:inline-block;padding:10px 18px;background:#8a1b33;color:#fff;text-decoration:none;border-radius:4px;font-family:system-ui,sans-serif;font-size:14px">Reply on WhatsApp</a>
         <a href="${SITE_URL}/admin/enquiries" style="display:inline-block;margin-left:8px;padding:10px 18px;border:1px solid #e9dfd0;color:#8a1b33;text-decoration:none;border-radius:4px;font-family:system-ui,sans-serif;font-size:14px">All enquiries</a>
       </p>`,
    ),
    text: [
      `New enquiry from ${name}`,
      '',
      ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
      enquiry.message ? `\n${enquiry.message}` : '',
      '',
      `${SITE_URL}/admin/enquiries`,
    ]
      .filter((l) => l !== '')
      .join('\n'),
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
