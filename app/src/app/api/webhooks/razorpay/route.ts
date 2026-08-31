import { NextResponse } from 'next/server';
import { markOrderPaid } from '@/lib/orders';
import { hasWebhookSecret, verifyWebhookSignature } from '@/lib/razorpay';

export const runtime = 'nodejs';

/**
 * Razorpay's server-to-server notification — the authoritative record of a
 * payment, because it arrives whether or not the guest's browser survives
 * the redirect.
 *
 * The signature covers the exact bytes Razorpay sent, so the body is read as
 * text and never re-serialised.
 */
export async function POST(request: Request) {
  if (!hasWebhookSecret) {
    // Refusing is the safe default: without a secret every caller would look
    // legitimate, and this endpoint marks orders paid.
    return NextResponse.json({ error: 'Webhook not configured.' }, { status: 503 });
  }

  const raw = await request.text();
  const signature = request.headers.get('x-razorpay-signature') ?? '';

  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; notes?: Record<string, string> } };
    };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Malformed payload.' }, { status: 400 });
  }

  if (event.event !== 'payment.captured') {
    // Authorised-but-uncaptured, refunds and failures are acknowledged so
    // Razorpay stops retrying, but they do not unlock anything.
    return NextResponse.json({ ok: true, ignored: event.event ?? 'unknown' });
  }

  const payment = event.payload?.payment?.entity;
  const orderId = payment?.notes?.order_id;
  if (!orderId || !payment?.id) {
    return NextResponse.json({ error: 'Missing order reference.' }, { status: 400 });
  }

  const res = await markOrderPaid(orderId, payment.id);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 500 });

  return NextResponse.json({ ok: true, alreadyPaid: res.alreadyPaid });
}
