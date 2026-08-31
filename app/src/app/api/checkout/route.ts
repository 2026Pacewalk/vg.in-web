import { NextResponse } from 'next/server';
import { createClient, createPrivilegedClient, getUser } from '@/lib/supabase/server';
import {
  RAZORPAY_KEY_ID,
  createRazorpayOrder,
  isRazorpayConfigured,
  isSandboxCheckout,
  planPrice,
} from '@/lib/razorpay';

export const runtime = 'nodejs';

/**
 * Starts a purchase: records a pending order, then asks Razorpay for one.
 *
 * The client sends only which invitation and which plan. The price is looked
 * up here.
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

  const price = planPrice(body.plan);
  if (!price) {
    return NextResponse.json(
      { error: 'That plan is not available to buy online. Please contact us.' },
      { status: 400 },
    );
  }

  const { data: invite } = await supabase
    .from('invitations')
    .select('id, user_id')
    .eq('id', body.invitationId)
    .single();

  const owner = (invite as { user_id: string } | null)?.user_id;
  if (!owner || owner !== user.id) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      invitation_id: body.invitationId,
      plan: price.id,
      amount_inr: price.amountInr,
      status: 'pending',
      provider: isRazorpayConfigured ? 'razorpay' : 'sandbox',
      provider_ref: null,
    })
    .select('id')
    .single();

  if (error || !order) {
    return NextResponse.json({ error: error?.message ?? 'Could not start checkout.' }, { status: 500 });
  }

  const orderId = (order as { id: string }).id;

  // Order rows are writable only by the service role from here on — a couple
  // inserting their own pending order is fine; a couple editing its status
  // is not.
  const privileged = await createPrivilegedClient();

  if (isSandboxCheckout) {
    // No keys configured: hand back a marker the client turns into a
    // confirm dialog. Nothing here can produce a real payment.
    return NextResponse.json({
      sandbox: true,
      orderId,
      amountInr: price.amountInr,
      plan: price.name,
    });
  }

  if (!isRazorpayConfigured) {
    return NextResponse.json({ error: 'Payments are not configured.' }, { status: 503 });
  }

  try {
    const rp = await createRazorpayOrder(price.amountInr, orderId, {
      invitation_id: body.invitationId,
      plan: price.id,
      order_id: orderId,
    });

    await privileged?.from('orders').update({ provider_ref: rp.id }).eq('id', orderId);

    return NextResponse.json({
      sandbox: false,
      keyId: RAZORPAY_KEY_ID,
      razorpayOrderId: rp.id,
      amount: rp.amount,
      currency: rp.currency,
      orderId,
      plan: price.name,
    });
  } catch (err) {
    await privileged?.from('orders').update({ status: 'failed' }).eq('id', orderId);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Checkout failed.' },
      { status: 502 },
    );
  }
}
