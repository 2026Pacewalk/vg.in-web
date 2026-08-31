import { createHmac, timingSafeEqual } from 'node:crypto';
import { PLANS } from '@/lib/types';

/**
 * Razorpay integration.
 *
 * Two rules run through all of this:
 *
 *  1. The amount is never taken from the browser. It is looked up from PLANS
 *     on the server, because a price posted by the client is a price the
 *     client can change.
 *  2. A payment counts as real only once its signature verifies. The
 *     checkout callback and the webhook are both signed; nothing marks an
 *     order paid without checking one of them.
 */

export const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID ?? '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET ?? '';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET ?? '';

export const isRazorpayConfigured = Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);

/**
 * With no keys present the checkout runs in a clearly-labelled sandbox so the
 * rest of the flow — order rows, plan upgrade, admin screen — can be exercised
 * locally. It is refused outright in production, where a fake "paid" order
 * would be indistinguishable from a real one.
 */
export const isSandboxCheckout =
  !isRazorpayConfigured && process.env.NODE_ENV !== 'production';

export interface PlanPrice {
  id: string;
  name: string;
  amountInr: number;
}

/** Server-side price lookup. Returns null for a plan we do not sell. */
export function planPrice(planId: string): PlanPrice | null {
  const plan = PLANS.find((p) => p.id === planId);
  if (!plan) return null;
  // Bespoke is quoted per couple, so it cannot be self-served through checkout.
  if (plan.id === 'bespoke') return null;
  return { id: plan.id, name: plan.name, amountInr: plan.priceInr };
}

/** Constant-time hex-digest comparison. */
function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, 'hex');
  const bb = Buffer.from(b, 'hex');
  if (ab.length === 0 || ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
}

/** Creates an order with Razorpay. Amount is in rupees; Razorpay wants paise. */
export async function createRazorpayOrder(
  amountInr: number,
  receipt: string,
  notes: Record<string, string>,
): Promise<RazorpayOrder> {
  const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');

  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(amountInr * 100),
      currency: 'INR',
      receipt,
      notes,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Razorpay order failed (${res.status}): ${detail.slice(0, 200)}`);
  }

  return (await res.json()) as RazorpayOrder;
}

/**
 * Verifies the signature Razorpay's checkout hands back in the browser.
 * The signed payload is `order_id|payment_id`.
 */
export function verifyCheckoutSignature(
  orderId: string,
  paymentId: string,
  signature: string,
): boolean {
  if (!RAZORPAY_KEY_SECRET || !signature) return false;
  const expected = createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return safeEqualHex(expected, signature);
}

/**
 * Verifies a webhook. The signature covers the exact raw body, so the caller
 * must pass the unparsed text — re-serialising the JSON would change the
 * bytes and fail every time.
 */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  if (!RAZORPAY_WEBHOOK_SECRET || !signature) return false;
  const expected = createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');
  return safeEqualHex(expected, signature);
}

export const hasWebhookSecret = Boolean(RAZORPAY_WEBHOOK_SECRET);
