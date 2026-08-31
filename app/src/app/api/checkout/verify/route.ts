import { NextResponse } from 'next/server';
import { createClient, getUser } from '@/lib/supabase/server';
import { markOrderPaid } from '@/lib/orders';
import { isSandboxCheckout, verifyCheckoutSignature } from '@/lib/razorpay';
import type { OrderRow } from '@/lib/types';

export const runtime = 'nodejs';

/**
 * Confirms a payment from the browser callback.
 *
 * The webhook is the authoritative path — a guest can close the tab before
 * this fires. This exists so the dashboard updates immediately instead of
 * making the couple wait and refresh.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: 'Not configured.' }, { status: 503 });

  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    orderId?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  } | null;

  if (!body?.orderId) {
    return NextResponse.json({ error: 'Missing order.' }, { status: 400 });
  }

  // Confirm this order belongs to the caller before touching it.
  const { data } = await supabase
    .from('orders')
    .select('id, user_id, provider_ref, status')
    .eq('id', body.orderId)
    .single();

  const order = data as Pick<OrderRow, 'id' | 'user_id' | 'provider_ref' | 'status'> | null;
  if (!order || order.user_id !== user.id) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  if (isSandboxCheckout) {
    // Development only. `isSandboxCheckout` is false in production, so this
    // branch cannot be used to conjure a paid order on a live site.
    const res = await markOrderPaid(order.id, 'sandbox');
    return res.ok
      ? NextResponse.json({ ok: true, sandbox: true, alreadyPaid: res.alreadyPaid })
      : NextResponse.json({ error: res.error }, { status: 500 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: 'Incomplete payment details.' }, { status: 400 });
  }

  // The order id must be the one we created for this row, not one the client
  // chose — otherwise a valid signature from an unrelated order would pass.
  if (order.provider_ref !== razorpay_order_id) {
    return NextResponse.json({ error: 'Payment does not match this order.' }, { status: 400 });
  }

  if (!verifyCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    return NextResponse.json({ error: 'Payment could not be verified.' }, { status: 400 });
  }

  const res = await markOrderPaid(order.id, razorpay_payment_id);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 500 });

  return NextResponse.json({ ok: true, alreadyPaid: res.alreadyPaid });
}
