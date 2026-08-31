'use server';

import { revalidatePath } from 'next/cache';
import { createPrivilegedClient, isAdmin } from '@/lib/supabase/server';
import type { EnquiryStatus } from '@/lib/types';

interface Result {
  ok: boolean;
  error?: string;
}

const STATUSES: EnquiryStatus[] = ['new', 'contacted', 'won', 'lost'];

/**
 * Moves an enquiry through the pipeline.
 *
 * Enquiries are staff-only, so this checks `isAdmin` before reaching for the
 * privileged client — the client itself bypasses row-level security, and that
 * is only safe once the caller has been established as staff.
 */
export async function setEnquiryStatus(id: string, status: EnquiryStatus): Promise<Result> {
  if (!(await isAdmin())) return { ok: false, error: 'Not permitted.' };
  if (!STATUSES.includes(status)) return { ok: false, error: 'Unknown status.' };

  const db = await createPrivilegedClient();
  if (!db) return { ok: false, error: 'Not configured.' };

  const { error } = await db.from('enquiries').update({ status }).eq('id', id);
  if (error) return { ok: false, error: error.message };

  revalidatePath('/admin/enquiries');
  return { ok: true };
}

/** Free-text follow-up notes. */
export async function setEnquiryNotes(id: string, notes: string): Promise<Result> {
  if (!(await isAdmin())) return { ok: false, error: 'Not permitted.' };

  const db = await createPrivilegedClient();
  if (!db) return { ok: false, error: 'Not configured.' };

  const { error } = await db
    .from('enquiries')
    .update({ notes: notes.trim().slice(0, 4000) || null })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };

  revalidatePath('/admin/enquiries');
  return { ok: true };
}
