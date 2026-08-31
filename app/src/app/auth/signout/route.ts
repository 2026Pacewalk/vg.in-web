import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { LOCAL_SESSION_COOKIE } from '@/lib/supabase/config';

export async function POST(request: Request) {
  const supabase = await createClient();
  await supabase?.auth.signOut();

  const res = NextResponse.redirect(new URL('/', request.url), { status: 303 });
  res.cookies.delete(LOCAL_SESSION_COOKIE);
  return res;
}
