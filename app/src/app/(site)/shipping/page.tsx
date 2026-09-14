import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, ToConfirm } from '@/components/site/Legal';
import { CONTACT } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy',
  description:
    'VideoGiri sells digital invitations only — nothing is shipped. Your invitation is delivered as a live link as soon as you publish it after payment.',
  alternates: { canonical: '/shipping' },
};

export default function ShippingPage() {
  return (
    <LegalPage
      title="Shipping & Delivery"
      updated="14 September 2026"
      current="/shipping"
      intro="VideoGiri is a digital service. Nothing is printed or posted — here is what delivery means for your invitation."
    >
      <h2>No physical shipping</h2>
      <p>
        We do not sell or ship physical goods. There are no shipping charges, no couriers and no delivery
        addresses involved in any order.
      </p>

      <h2>What &ldquo;delivery&rdquo; means</h2>
      <p>
        Your invitation is delivered when it goes live: once your payment is confirmed and you publish, your
        invitation link works for anyone you share it with. The link is shown in your dashboard, ready to copy
        or forward on WhatsApp.
      </p>

      <h2>When it is delivered</h2>
      <ul>
        <li><strong>If you build it yourself:</strong> immediately. Publishing takes effect as soon as the payment is confirmed.</li>
        <li><strong>If you send us your details to set up:</strong> a first draft within 24 working hours of receiving everything we need, for you to review before publishing.</li>
        <li><strong>Bespoke plan:</strong> <ToConfirm>typical delivery time for a Bespoke design</ToConfirm>, agreed with you when the work begins.</li>
      </ul>

      <h2>Where we deliver</h2>
      <p>
        Anywhere. An invitation is a web link, so it works for guests in India and abroad alike, on any phone
        with a browser. Payments are taken in Indian rupees through Razorpay.
      </p>

      <h2>How long it stays available</h2>
      <p>
        Your invitation stays open to guests until 90 days after the event date, then becomes private
        automatically. You keep access to it and its RSVP list from your dashboard. You can edit it as often as
        you like until the event.
      </p>

      <h2>If your invitation is not live</h2>
      <p>
        If your payment went through but your invitation has not gone live, contact us on WhatsApp at{' '}
        {CONTACT.phone} or email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> and we will sort it out.
        If we cannot deliver, our <Link href="/refund">Refund &amp; Cancellation Policy</Link> applies.
      </p>
    </LegalPage>
  );
}
