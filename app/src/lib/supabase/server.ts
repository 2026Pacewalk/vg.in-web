import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured, useLocalDb, LOCAL_SESSION_COOKIE } from './config';
import { createLocalClient } from '@/lib/localdb/client';
import type { Profile } from '@/lib/types';

/**
 * Request-scoped Supabase client. Returns null when the project has no keys
 * yet, so callers can fall back to the public/demo experience.
 */
export async function createClient() {
  if (useLocalDb) {
    const jar = await cookies();
    return createLocalClient({
      sessionToken: jar.get(LOCAL_SESSION_COOKIE)?.value ?? null,
    }) as unknown as ReturnType<typeof createServerClient>;
  }
  if (!isSupabaseConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Session refresh is handled by middleware instead.
        }
      },
    },
  });
}

/**
 * Service-role client. Bypasses RLS — only ever call this from server code
 * that has already verified the caller is an admin.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!isSupabaseConfigured || !key) return null;

  // Imported lazily so the service key never lands in a client bundle.
  const { createClient: createSbClient } = require('@supabase/supabase-js');
  return createSbClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * A client that bypasses row-level security, in whichever backend is running.
 *
 * Needed because a couple may insert their own order but must never update
 * one — marking an order paid is a decision only a verified payment makes.
 * Call this only after establishing that the caller is entitled to it.
 */
export async function createPrivilegedClient() {
  if (useLocalDb) {
    return createLocalClient({ sessionToken: null, privileged: true }) as unknown as
      ReturnType<typeof createServerClient>;
  }
  return createAdminClient() as ReturnType<typeof createServerClient> | null;
}

/** The signed-in user, or null. */
export async function getUser() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

/** The signed-in user's profile row, or null. */
export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userData.user.id)
    .single();

  return (data as Profile) ?? null;
}

export async function isAdmin(): Promise<boolean> {
  const profile = await getProfile();
  return profile?.role === 'admin';
}
