'use client';

import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured, useLocalDb } from './config';

/**
 * In local mode there is no Supabase to talk to, so sign-in and sign-up go
 * through /api/local-auth/*, which owns the JSON store and sets the session
 * cookie. The shape mirrors the bits of supabase.auth the forms use.
 */
function createLocalBrowserClient() {
  const post = async (path: string, body: Record<string, unknown>) => {
    const res = await fetch(`/api/local-auth/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { data: { session: null }, error: { message: json.error || 'Sign-in failed' } };
    return { data: { session: { user: json.user } }, error: null };
  };

  return {
    auth: {
      signInWithPassword: (creds: { email: string; password: string }) => post('signin', creds),
      signUp: (creds: {
        email: string;
        password: string;
        options?: { data?: { full_name?: string; phone?: string } };
      }) =>
        post('signup', {
          email: creds.email,
          password: creds.password,
          full_name: creds.options?.data?.full_name ?? '',
          phone: creds.options?.data?.phone ?? '',
        }),
    },
  };
}

/** Browser client, or null when neither backend is available. */
export function createClient() {
  if (useLocalDb) {
    return createLocalBrowserClient() as unknown as ReturnType<typeof createBrowserClient>;
  }
  if (!isSupabaseConfigured) return null;
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
