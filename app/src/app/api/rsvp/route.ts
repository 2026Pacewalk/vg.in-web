import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { notifyCoupleOfRsvp } from '@/lib/notify';

const MAX = { name: 120, phone: 32, message: 1000 };

/**
 * Public endpoint: a wedding guest submitting an RSVP. RLS on the rsvps table
 * is what actually enforces "only for a published, open invitation" — the
 * checks here are for clear error messages, not security.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: 'RSVPs are not configured yet.' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const invitationId = String(body.invitationId ?? '').trim();
  const groupId = String(body.groupId ?? '').trim() || null;
  const name = String(body.name ?? '').trim().slice(0, MAX.name);
  const phone = String(body.phone ?? '').trim().slice(0, MAX.phone);
  const message = String(body.message ?? '').trim().slice(0, MAX.message);
  const attending = body.attending === 'no' ? 'no' : 'yes';

  const guestsRaw = Number(body.guests ?? 1);
  const guests = Number.isFinite(guestsRaw) ? Math.min(50, Math.max(0, Math.trunc(guestsRaw))) : 1;

  const events = Array.isArray(body.events)
    ? body.events.map(String).slice(0, 20)
    : [];

  if (!invitationId) {
    return NextResponse.json({ error: 'Missing invitation.' }, { status: 400 });
  }
  if (!name) {
    return NextResponse.json({ error: 'Please tell us your name.' }, { status: 400 });
  }

  const { error } = await supabase.from('rsvps').insert({
    invitation_id: invitationId,
    group_id: groupId,
    name,
    phone: phone || null,
    attending,
    guests,
    events,
    message: message || null,
  });

  if (error) {
    // The RLS policy rejects rows for unpublished or closed invitations.
    return NextResponse.json(
      { error: 'This invitation is no longer accepting responses.' },
      { status: 403 },
    );
  }

  // The RSVP is saved; telling the couple is a separate concern. Awaiting a
  // mail provider here would make a guest watch a spinner for our benefit.
  void notifyCoupleOfRsvp({
    invitationId,
    name,
    phone: phone || null,
    attending,
    guests,
    events,
    message: message || null,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
