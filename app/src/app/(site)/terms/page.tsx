import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, ToConfirm } from '@/components/site/Legal';
import { CONTACT } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'The terms for using VideoGiri digital invitations — accounts, one-time payments through Razorpay, your content, the 90-day auto-private rule, and liability.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="14 September 2026"
      current="/terms"
      intro="The agreement between you and VideoGiri when you create an account, buy a plan, or publish an invitation."
    >
      <h2>1. Who you are dealing with</h2>
      <p>
        VideoGiri is operated by Pacewalk (<ToConfirm>registered legal name and type of business entity</ToConfirm>),
        registered office <ToConfirm>registered business address</ToConfirm>, GSTIN <ToConfirm>GSTIN</ToConfirm>.
        By creating an account or buying a plan you agree to these terms. If you do not agree, please do not use
        the service.
      </p>

      <h2>2. The service</h2>
      <p>
        VideoGiri provides digital invitations: a web page for your wedding, engagement, birthday, anniversary,
        housewarming, baby shower or other celebration, shared with guests by link, with RSVP collection and a
        dashboard for the host. It is an entirely digital service. No physical goods are sold or shipped — see{' '}
        <Link href="/shipping">Shipping &amp; Delivery</Link>.
      </p>

      <h2>3. Your account</h2>
      <ul>
        <li>You must be at least 18 years old and give accurate details.</li>
        <li>Keep your password private. You are responsible for what happens under your account.</li>
        <li>Tell us promptly if you think someone else has accessed it.</li>
      </ul>

      <h2>4. Plans and payment</h2>
      <ul>
        <li>Each plan is a single one-time payment at the price shown on our <Link href="/pricing">pricing page</Link> when you buy. There is no subscription and nothing renews automatically.</li>
        <li>Payments are processed by Razorpay, by UPI, credit or debit card, or netbanking. Razorpay&rsquo;s own terms apply to the payment itself.</li>
        <li>Prices are in Indian rupees. <ToConfirm>whether listed prices include GST, and whether a GST invoice is issued for every order</ToConfirm>.</li>
        <li>You can build and preview an invitation before paying. Payment is taken when you choose to publish.</li>
        <li>What each plan includes is described on the pricing page at the time of purchase.</li>
      </ul>

      <h2>5. Refunds and cancellation</h2>
      <p>
        Refunds are governed by our <Link href="/refund">Refund &amp; Cancellation Policy</Link>, which forms part of
        these terms.
      </p>

      <h2>6. Editing and availability of your invitation</h2>
      <ul>
        <li>You can edit your invitation as often as you like until the event.</li>
        <li>Your invitation stays open to anyone with its link until 90 days after the event date. It then becomes private automatically. You keep access to it and to its RSVP list from your dashboard.</li>
        <li>We aim to keep the service available at all times, but cannot guarantee uninterrupted access; maintenance or events outside our control may occasionally interrupt it.</li>
      </ul>

      <h2>7. Your content</h2>
      <ul>
        <li>You own the names, text, photographs and other material you add. You give us permission to store, process and display it only as needed to provide the service to you and the people you share it with.</li>
        <li>You confirm you have the right to use everything you upload, and the consent of the people who appear in your photographs.</li>
        <li>Guest replies are collected on your behalf. Use your guest list only for your event, and handle guests&rsquo; details with care.</li>
      </ul>

      <h2>8. Acceptable use</h2>
      <p>You agree not to use VideoGiri to:</p>
      <ul>
        <li>publish anything unlawful, defamatory, obscene, hateful, or that infringes someone else&rsquo;s rights;</li>
        <li>impersonate another person, or collect information from guests under false pretences;</li>
        <li>send spam, or attempt to disrupt, probe or gain unauthorised access to the service.</li>
      </ul>
      <p>We may remove content or suspend an account that breaks these rules, and will tell you why where we can.</p>

      <h2>9. Our designs</h2>
      <p>
        The templates, artwork, animations, software and branding of VideoGiri belong to us or our licensors. Buying
        a plan gives you the right to use a design for your own invitation. It does not permit copying, reselling
        or reusing our designs elsewhere.
      </p>

      <h2>10. Liability</h2>
      <p>
        The service is provided with reasonable care and skill. To the extent the law allows, we are not liable for
        indirect or consequential loss, and our total liability for any claim relating to an order is limited to
        the amount you paid for that order. Nothing in these terms limits rights you have under consumer protection
        law that cannot be excluded.
      </p>

      <h2>11. Ending the agreement</h2>
      <p>
        You can stop using the service and ask us to delete your account at any time. We may suspend or close an
        account that seriously or repeatedly breaks these terms.
      </p>

      <h2>12. Governing law</h2>
      <p>
        These terms are governed by the laws of India. The courts at <ToConfirm>city for jurisdiction</ToConfirm>{' '}
        have exclusive jurisdiction over any dispute.
      </p>

      <h2>13. Contact and grievances</h2>
      <p>
        Questions about these terms: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or {CONTACT.phone}.
        Grievance Officer: <ToConfirm>name, email address and phone number of the Grievance Officer</ToConfirm>.
      </p>

      <h2>14. Changes</h2>
      <p>
        We may update these terms. The date at the top shows the latest version. Changes do not apply retrospectively
        to an order already paid for.
      </p>
    </LegalPage>
  );
}
