import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Checks a guest's passcode server-side and, on success, sets a cookie for
 * that one invitation. The passcode itself is never sent to the browser, and
 * a wrong guess returns the same generic message whether or not the
 * invitation exists.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Not available.' }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const invitationId = String(body.invitationId ?? '').trim();
  const passcode = String(body.passcode ?? '').trim();

  if (!invitationId || !passcode) {
    return NextResponse.json({ error: 'That passcode did not work.' }, { status: 401 });
  }

  const { data } = await supabase
    .from('invitations')
    .select('passcode, status')
    .eq('id', invitationId)
    .single();

  const row = data as { passcode: string | null; status: string } | null;

  // Same response either way — do not confirm an invitation exists.
  if (!row || row.status !== 'published' || !row.passcode || row.passcode !== passcode) {
    return NextResponse.json({ error: 'That passcode did not work.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(`vg_inv_${invitationId}`, 'ok', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 120,
  });
  return res;
}
