import { NextResponse } from 'next/server';
import { createClient, createPrivilegedClient, getUser } from '@/lib/supabase/server';
import { getPaidSummary, markOrderPaid } from '@/lib/orders';
import { quote } from '@/lib/plans';
import { getTemplate } from '@/lib/templates';
import {
  RAZORPAY_KEY_ID,
  createRazorpayOrder,
  isRazorpayConfigured,
  isSandboxCheckout,
} from '@/lib/razorpay';

export const runtime = 'nodejs';

/**
 * Starts a purchase: records a pending order, then asks Razorpay for one.
 *
 * The client sends only which invitation and which plan. The price is worked
 * out here from the invitation's design and what it has already paid, so a
 * ₹1,499 design is charged ₹1,499 and an upgrade is charged the difference.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: 'Not configured.' }, { status: 503 });

  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    invitationId?: string;
    plan?: string;
  } | null;

  if (!body?.invitationId || !body?.plan) {
    return NextResponse.json({ error: 'Missing invitation or plan.' }, { status: 400 });
  }

  const { data: invite } = await supabase
    .from('invitations')
    .select('id, user_id, templates(slug)')
    .eq('id', body.invitationId)
    .single();

  const row = invite as { user_id: string; templates: { slug: string } | null } | null;
  if (!row?.user_id || row.user_id !== user.id) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  const template = row.templates ? getTemplate(row.templates.slug) : undefined;
  if (!template) {
    return NextResponse.json(
      { error: 'This design is not available to buy online. Please contact us.' },
      { status: 400 },
    );
  }

  const paid = await getPaidSummary(body.invitationId);
  const price = quote(body.plan, template, paid.plan, paid.totalInr);
  if (!price.ok) {
    return NextResponse.json({ error: price.error }, { status: 400 });
  }

  // Order rows are writable only by the service role once created — a couple
  // inserting their own pending order is fine; a couple editing its status
  // is not.
  const privileged = await createPrivilegedClient();

  // An upgrade already covered by earlier payments (possible for orders made
  // before design-based pricing) needs no gateway: record it at ₹0 and apply.
  const settled = price.amountInr === 0;

  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      invitation_id: body.invitationId,
      plan: price.plan,
      // The real amount charged for this order — for an upgrade, the
      // difference, so revenue on the admin screen adds up.
      amount_inr: price.amountInr,
      status: 'pending',
      provider: settled ? 'credit' : isRazorpayConfigured ? 'razorpay' : 'sandbox',
      provider_ref: null,
    })
    .select('id')
    .single();

  if (error || !order) {
    return NextResponse.json({ error: error?.message ?? 'Could not start checkout.' }, { status: 500 });
  }

  const orderId = (order as { id: string }).id;

  if (settled) {
    const res = await markOrderPaid(orderId, 'credit');
    return res.ok
      ? NextResponse.json({ settled: true, orderId, plan: price.planName })
      : NextResponse.json({ error: res.error }, { status: 500 });
  }

  if (isSandboxCheckout) {
    // No keys configured: hand back a marker the client turns into a
    // confirm dialog. Nothing here can produce a real payment.
    return NextResponse.json({
      sandbox: true,
      orderId,
      amountInr: price.amountInr,
      plan: price.planName,
      upgrade: price.isUpgrade,
    });
  }

  if (!isRazorpayConfigured) {
    return NextResponse.json({ error: 'Payments are not configured.' }, { status: 503 });
  }

  try {
    const rp = await createRazorpayOrder(price.amountInr, orderId, {
      invitation_id: body.invitationId,
      plan: price.plan,
      order_id: orderId,
      upgrade: price.isUpgrade ? 'yes' : 'no',
    });

    await privileged?.from('orders').update({ provider_ref: rp.id }).eq('id', orderId);

    return NextResponse.json({
      sandbox: false,
      keyId: RAZORPAY_KEY_ID,
      razorpayOrderId: rp.id,
      amount: rp.amount,
      currency: rp.currency,
      orderId,
      plan: price.planName,
      upgrade: price.isUpgrade,
    });
  } catch (err) {
    await privileged?.from('orders').update({ status: 'failed' }).eq('id', orderId);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Checkout failed.' },
      { status: 502 },
    );
  }
}
