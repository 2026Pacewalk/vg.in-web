import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, ToConfirm } from '@/components/site/Legal';
import { CONTACT } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description:
    'When a VideoGiri payment can be refunded or an order cancelled, how to ask, and how refunds reach your original payment method through Razorpay.',
  alternates: { canonical: '/refund' },
};

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      updated="14 September 2026"
      current="/refund"
      intro="When a payment can be refunded, how to ask, and how long it takes to reach you."
    >
      {/* The substance below is a proposal the owner has not yet approved. */}
      <p className="legal-proposal" role="note">
        <strong>Proposed policy.</strong> The refund terms on this page are a draft proposal and are{' '}
        <ToConfirm>refund policy approved by the business owner</ToConfirm>.
      </p>

      <h2>The short version</h2>
      <ul>
        <li><strong>Before your invitation is first published:</strong> full refund on request, within <ToConfirm>refund window, e.g. 7 days of payment</ToConfirm>.</li>
        <li><strong>After it has been published:</strong> no refund, because the invitation has been delivered and your link is live.</li>
        <li><strong>Charged twice, or charged without an order:</strong> the extra amount is always refunded in full.</li>
      </ul>

      <h2>Why publishing is the line</h2>
      <p>
        VideoGiri is a digital service. You can build and preview your invitation in full before paying, so you
        know exactly what you are buying. Once you publish, the invitation is live and can be shared with
        guests immediately, which is the point at which the service has been delivered.
      </p>

      <h2>Cancelling an order</h2>
      <p>
        If you have paid but not yet published, you can cancel by writing to us. A cancelled order is treated as a
        refund request before publishing, above. Your draft stays in your dashboard unless you ask us to delete it.
      </p>

      <h2>Bespoke plan</h2>
      <p>
        Bespoke invitations involve custom design work that begins soon after payment. Proposed: refundable in full
        before our designer shares a first draft; after that, <ToConfirm>whether a partial refund applies once a
        first draft has been shared, and how much</ToConfirm>.
      </p>

      <h2>If something goes wrong on our side</h2>
      <p>
        If a fault on our side stops a published invitation from working and we cannot fix it within a reasonable
        time, contact us and we will put it right or discuss a refund. <ToConfirm>refund terms when a published
        invitation cannot be restored</ToConfirm>.
      </p>

      <h2>How to ask for a refund</h2>
      <p>
        Email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or WhatsApp {CONTACT.phone} with the email
        address on your account and the date of payment. We will confirm whether the request qualifies within{' '}
        <ToConfirm>response time, in working days</ToConfirm>.
      </p>

      <h2>How refunds are paid</h2>
      <p>
        Approved refunds are made through Razorpay to the same UPI account, card or bank account you paid with. We
        cannot send a refund anywhere else. Once we have started it, the time it takes to appear depends on your
        bank or card issuer: <ToConfirm>typical refund processing time, e.g. 5–7 working days</ToConfirm>.
      </p>

      <h2>Related</h2>
      <p>
        See our <Link href="/terms">Terms of Service</Link> and <Link href="/shipping">Shipping &amp; Delivery</Link>{' '}
        policy.
      </p>
    </LegalPage>
  );
}
