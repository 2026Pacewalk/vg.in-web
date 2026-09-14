'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  invitationId: string;
  plan: string;
  planName: string;
  amountInr: number;
  couple: string;
  email?: string;
  phone?: string;
  /** Button text. Defaults to "Pay ₹X — Plan". */
  label?: string;
  /** Button style, e.g. "btn--ghost" for the lesser option. */
  variant?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const CHECKOUT_JS = 'https://checkout.razorpay.com/v1/checkout.js';

function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_JS}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Could not load checkout.')));
      return;
    }
    const s = document.createElement('script');
    s.src = CHECKOUT_JS;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load checkout.'));
    document.body.appendChild(s);
  });
}

export function UpgradeButton({
  invitationId,
  plan,
  planName,
  amountInr,
  couple,
  email,
  phone,
  label,
  variant = 'btn--primary',
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async (orderId: string, payload: Record<string, string> = {}) => {
    const res = await fetch('/api/checkout/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Payment could not be confirmed.');
    router.refresh();
  };

  const start = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId, plan }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Could not start checkout.');

      if (data.settled) {
        // Already covered by earlier payments — nothing to charge.
        router.refresh();
        return;
      }

      if (data.sandbox) {
        // No Razorpay keys configured — development only.
        const go = window.confirm(
          `Test mode — no payment gateway is configured.\n\n` +
            `Simulate paying ₹${data.amountInr.toLocaleString('en-IN')} ` +
            `${data.upgrade ? 'to upgrade to' : 'for'} the ${data.plan} plan?`,
        );
        if (!go) return;
        await confirm(data.orderId);
        return;
      }

      await loadCheckout();
      if (!window.Razorpay) throw new Error('Checkout unavailable.');

      const rz = new window.Razorpay({
        key: data.keyId,
        order_id: data.razorpayOrderId,
        amount: data.amount,
        currency: data.currency,
        name: 'VideoGiri',
        description: `${data.upgrade ? 'Upgrade to ' : ''}${data.plan} plan — ${couple}`,
        prefill: { email: email ?? '', contact: phone ?? '' },
        theme: { color: '#8a1b33' },
        handler: async (r: Record<string, string>) => {
          try {
            await confirm(data.orderId, r);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Payment could not be confirmed.');
          }
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      });
      rz.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className={`btn ${variant}`} onClick={start} disabled={busy}>
        {busy ? 'Opening…' : label ?? `Pay ₹${amountInr.toLocaleString('en-IN')} — ${planName}`}
      </button>
      {error && <p className="photo__msg photo__msg--bad">{error}</p>}
    </>
  );
}
