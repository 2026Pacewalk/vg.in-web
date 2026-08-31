import { createPrivilegedClient } from '@/lib/supabase/server';
import type { OrderRow } from '@/lib/types';

/**
 * Marks an order paid and upgrades the invitation it belongs to.
 *
 * Written once and shared by the checkout callback and the webhook, because
 * both can arrive — the guest's browser confirms, and Razorpay posts the same
 * event server-to-server. Whichever lands first wins; the second is a no-op.
 * Marking twice would otherwise double-count revenue on the admin screen.
 */
export async function markOrderPaid(
  orderId: string,
  providerRef: string,
): Promise<{ ok: true; alreadyPaid: boolean } | { ok: false; error: string }> {
  const db = await createPrivilegedClient();
  if (!db) return { ok: false, error: 'Not configured.' };

  const { data } = await db.from('orders').select('*').eq('id', orderId).single();
  const order = data as OrderRow | null;
  if (!order) return { ok: false, error: 'Order not found.' };

  if (order.status === 'paid') return { ok: true, alreadyPaid: true };

  const { error } = await db
    .from('orders')
    .update({ status: 'paid', provider_ref: providerRef })
    .eq('id', orderId);

  if (error) return { ok: false, error: error.message };

  // The plan lives on the invitation because that is what the templates and
  // the publish check read.
  if (order.invitation_id) {
    await db.from('invitations').update({ plan: order.plan }).eq('id', order.invitation_id);
  }

  return { ok: true, alreadyPaid: false };
}

/** True when this invitation has been paid for. */
export async function isInvitationPaid(invitationId: string): Promise<boolean> {
  const db = await createPrivilegedClient();
  if (!db) return false;

  const { data } = await db
    .from('orders')
    .select('id, status')
    .eq('invitation_id', invitationId)
    .eq('status', 'paid')
    .limit(1);

  return ((data ?? []) as unknown[]).length > 0;
}
