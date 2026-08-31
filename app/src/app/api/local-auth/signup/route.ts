import { NextResponse } from 'next/server';
import { localSignUp } from '@/lib/localdb/client';
import { LOCAL_SESSION_COOKIE, useLocalDb } from '@/lib/supabase/config';

/** Local-development sign-up. Not reachable when Supabase is configured. */
export async function POST(request: Request) {
  if (!useLocalDb) {
    return NextResponse.json({ error: 'Local auth is disabled.' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const email = String(body.email ?? '').trim();
  const password = String(body.password ?? '');

  if (!email || password.length < 8) {
    return NextResponse.json(
      { error: 'Email and a password of at least 8 characters are required.' },
      { status: 400 },
    );
  }

  const result = localSignUp(email, password, String(body.full_name ?? ''), String(body.phone ?? ''));
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const res = NextResponse.json({ ok: true, user: { email } });
  res.cookies.set(LOCAL_SESSION_COOKIE, result.token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
