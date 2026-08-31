/**
 * Supabase is optional. The marketing site and template previews must keep
 * working without it, so every entry point checks this first.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY.length > 20;

/**
 * When there is no Supabase project, fall back to the local JSON database so
 * the dashboards can still be exercised. Set NEXT_PUBLIC_LOCAL_DB=off to get
 * the old "redirect to /setup" behaviour instead.
 */
export const useLocalDb =
  !isSupabaseConfigured && process.env.NEXT_PUBLIC_LOCAL_DB !== 'off';

/** Either backend is usable for auth and data. */
export const hasBackend = isSupabaseConfigured || useLocalDb;

/** Cookie holding the local dev session token. */
export const LOCAL_SESSION_COOKIE = 'vg_local_session';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000';
