'use server';

import { revalidatePath } from 'next/cache';
import { createPrivilegedClient, isAdmin } from '@/lib/supabase/server';

interface Result {
  ok: boolean;
  error?: string;
}

/**
 * The library is shared by every couple on the platform, so each of these
 * establishes staff status before reaching for the privileged client — that
 * client bypasses row-level security by design.
 */
async function staffDb() {
  if (!(await isAdmin())) return null;
  return createPrivilegedClient();
}

/** Retire a track without deleting it — invitations already using it keep playing. */
export async function setTrackActive(id: string, active: boolean): Promise<Result> {
  const db = await staffDb();
  if (!db) return { ok: false, error: 'Not permitted.' };

  const { error } = await db.from('music_tracks').update({ is_active: active }).eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePath('/admin/music');
  return { ok: true };
}

export async function updateTrack(
  id: string,
  fields: { title?: string; credit?: string; mood?: string },
): Promise<Result> {
  const db = await staffDb();
  if (!db) return { ok: false, error: 'Not permitted.' };

  const patch: Record<string, string | null> = {};
  if (fields.title !== undefined) {
    const t = fields.title.trim().slice(0, 120);
    if (!t) return { ok: false, error: 'A track needs a title.' };
    patch.title = t;
  }
  if (fields.credit !== undefined) patch.credit = fields.credit.trim().slice(0, 160) || null;
  if (fields.mood !== undefined) patch.mood = fields.mood.trim().slice(0, 40) || null;

  const { error } = await db.from('music_tracks').update(patch).eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePath('/admin/music');
  return { ok: true };
}

/**
 * Permanent removal. Offered separately from retiring because it breaks any
 * invitation still pointing at the file — the screen says so before you use it.
 */
export async function deleteTrack(id: string): Promise<Result> {
  const db = await staffDb();
  if (!db) return { ok: false, error: 'Not permitted.' };

  const { error } = await db.from('music_tracks').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePath('/admin/music');
  return { ok: true };
}
