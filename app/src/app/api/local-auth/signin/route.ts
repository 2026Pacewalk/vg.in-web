import { NextResponse } from 'next/server';
import { localSignIn } from '@/lib/localdb/client';
import { LOCAL_SESSION_COOKIE, useLocalDb } from '@/lib/supabase/config';

/** Local-development sign-in. Not reachable when Supabase is configured. */
export async function POST(request: Request) {
  if (!useLocalDb) {
    return NextResponse.json({ error: 'Local auth is disabled.' }, { status: 404 });
  }

  const { email, password } = await request.json().catch(() => ({}));
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const result = localSignIn(String(email), String(password));
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, user: { email } });
  res.cookies.set(LOCAL_SESSION_COOKIE, result.token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
