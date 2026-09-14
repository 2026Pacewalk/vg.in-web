import { createPrivilegedClient } from '@/lib/supabase/server';
import { planRank } from '@/lib/plans';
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
  // the publish check read. It is the best plan any paid order bought, so a
  // stale Signature checkout paid after a Royal upgrade can never downgrade.
  if (order.invitation_id) {
    const { plan } = await getPaidSummary(order.invitation_id);
    await db
      .from('invitations')
      .update({ plan: plan ?? order.plan })
      .eq('id', order.invitation_id);
  }

  return { ok: true, alreadyPaid: false };
}

/**
 * What an invitation has paid so far: the total in rupees across every paid
 * order (a first purchase plus any upgrades), and the best plan bought.
 * `plan` is null when nothing has been paid.
 */
export async function getPaidSummary(
  invitationId: string,
): Promise<{ totalInr: number; plan: string | null }> {
  const db = await createPrivilegedClient();
  if (!db) return { totalInr: 0, plan: null };

  const { data } = await db
    .from('orders')
    .select('plan, amount_inr, status')
    .eq('invitation_id', invitationId)
    .eq('status', 'paid');

  let totalInr = 0;
  let plan: string | null = null;
  for (const o of (data ?? []) as Pick<OrderRow, 'plan' | 'amount_inr'>[]) {
    totalInr += o.amount_inr || 0;
    if (plan === null || planRank(o.plan) > planRank(plan)) plan = o.plan;
  }
  return { totalInr, plan };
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
