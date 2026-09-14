import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, ToConfirm } from '@/components/site/Legal';
import { CONTACT } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'What VideoGiri collects when you create a digital invitation or RSVP to one, why we keep it, who processes it, the 90-day auto-private rule, and the cookies we use.',
  alternates: { canonical: '/privacy' },
};

/**
 * Written against what the code actually stores — see supabase/schema.sql
 * (profiles, invitations, rsvps, orders, enquiries), src/app/api/invite-unlock
 * for the passcode cookie, and public/sw.js for the offline cache. If any of
 * those change, this page has to change with them.
 */
const STORAGE: [string, string, string, string][] = [
  ['Sign-in session', 'Cookie', 'Keeps you signed in to your dashboard. Only set when you log in.', 'Until you sign out or the session ends'],
  ['Invitation passcode', 'Cookie', 'Remembers that you entered the correct passcode for a protected invitation, so you are not asked again.', '120 days'],
  ['Install prompt', 'Local storage', 'Remembers that you dismissed the “add to home screen” suggestion on an invitation.', 'Until you clear site data'],
  ['Offline copy', 'Service worker cache', 'Keeps site files and pages you have opened so an invitation still loads on a weak connection. The dashboard, admin area and API responses are never stored.', 'Until a newer version replaces it or you clear site data'],
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="14 September 2026"
      current="/privacy"
      intro="What we collect when you create an invitation or reply to one, why we keep it, and the choices you have."
    >
      <h2>Who we are</h2>
      <p>
        VideoGiri is a digital invitation service run by Pacewalk (
        <ToConfirm>registered legal name and type of business entity</ToConfirm>), with its registered
        office at <ToConfirm>registered business address</ToConfirm>. In this policy &ldquo;we&rdquo; and
        &ldquo;us&rdquo; mean that business. You can reach us at{' '}
        <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or {CONTACT.phone}.
      </p>
      <p>
        There are two kinds of people whose information we handle: <strong>hosts</strong>, who create an
        account and an invitation, and <strong>guests</strong>, who open an invitation and may reply to it.
      </p>

      <h2>What we collect from hosts</h2>
      <ul>
        <li><strong>Account details</strong> — your name, email address, WhatsApp number and a password. Passwords are stored only in hashed form by our authentication provider; we cannot read them.</li>
        <li><strong>Invitation content</strong> — everything you put into the editor: names, event dates, times and venues, photographs, stories, music choice, guest-list names and any passcode you set.</li>
        <li><strong>Orders</strong> — the plan you bought, the amount, the order status and the payment reference Razorpay gives us. Your card, UPI or bank details are entered on Razorpay&rsquo;s secure checkout and never reach our servers.</li>
      </ul>

      <h2>What we collect from guests</h2>
      <p>If you reply to an invitation, we store what you enter in the RSVP form:</p>
      <ul>
        <li>your name, and your phone number and email address if you give them;</li>
        <li>whether you are attending, how many people are coming, and which ceremonies;</li>
        <li>any message you write;</li>
        <li>which guest-list link you replied through, and when.</li>
      </ul>
      <p>
        <strong>Why:</strong> so the host who invited you knows who is coming. Your reply is shown to that host
        in their dashboard, can be exported by them as a spreadsheet for their caterer or venue, and is sent to
        them by email when you submit it. A message you write is shown publicly on the invitation&rsquo;s wishes
        wall only if the host chooses to display it. We do not use guest details to market to you.
      </p>
      <p>
        Simply opening an invitation adds one to its view count. That count is a number only; it does not record
        who you are.
      </p>

      <h2>Enquiries and affiliate applications</h2>
      <p>
        When you use the contact or affiliate form we store your name, phone number, email and what you tell us,
        so our team can reply. If you then choose to continue the conversation on WhatsApp, WhatsApp&rsquo;s own
        privacy terms apply to those messages.
      </p>

      <h2>How we use information</h2>
      <ul>
        <li>to publish and host your invitation and deliver RSVPs to you;</li>
        <li>to take payment and keep records of orders;</li>
        <li>to send service emails, such as RSVP notifications and replies to your enquiries;</li>
        <li>to provide support when you ask for it;</li>
        <li>to keep the service secure and prevent misuse.</li>
      </ul>
      <p>We do not sell personal information, and we do not use it for advertising.</p>

      <h2>Invitations become private 90 days after the event</h2>
      <p>
        An invitation stays open to anyone with its link until 90 days after the event date. After that it becomes
        private automatically: the public link no longer shows the invitation, so names, venues and photographs are
        not left on the open web indefinitely. The host keeps full access to the invitation and its RSVP list from
        their dashboard.
      </p>
      <p>
        For invitations with several ceremonies, the 90 days are counted from the end of the last one. Once an
        invitation is private it no longer accepts new RSVPs. An invitation with no event date set does not go
        private on its own.
      </p>

      <h2>Who processes information for us</h2>
      <p>We use a small number of service providers, each only for the job described:</p>
      <ul>
        <li><strong>Supabase</strong> — database, sign-in and photo storage.</li>
        <li><strong>Razorpay</strong> — payment processing.</li>
        <li><strong>Resend</strong> — sending service emails.</li>
        <li><strong>Hosting</strong> — <ToConfirm>hosting provider and the country where data is stored</ToConfirm>.</li>
        <li><strong>Google Fonts</strong> — your browser loads our typefaces from Google, which receives your IP address as part of that request.</li>
        <li><strong>Open-Meteo</strong> — provides the weather forecast for a venue. We send it the venue&rsquo;s location only, never anything about a guest.</li>
      </ul>
      <p>
        Tapping a venue&rsquo;s directions opens Google Maps, which is then subject to Google&rsquo;s privacy
        policy. We may also disclose information where the law requires it.
      </p>

      <h2>Cookies and local storage</h2>
      <p>
        We use only what the service needs to work. We do not use advertising cookies or third-party analytics
        trackers.
      </p>
      <div className="compare-scroll" style={{ marginTop: 'var(--sp-3)' }}>
        <table className="compare legal-table">
          <thead>
            <tr>
              <th scope="col">What</th>
              <th scope="col">Type</th>
              <th scope="col">Why</th>
              <th scope="col">How long</th>
            </tr>
          </thead>
          <tbody>
            {STORAGE.map(([what, type, why, howLong]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>{type}</td>
                <td>{why}</td>
                <td>{howLong}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        You can clear all of these from your browser&rsquo;s site settings at any time. Clearing the sign-in
        cookie signs you out; clearing the passcode cookie means you will be asked for the passcode again.
      </p>

      <h2>How long we keep information</h2>
      <p>
        Account, invitation and RSVP information is kept while the host&rsquo;s account is active.{' '}
        <ToConfirm>how long account, invitation, photo and RSVP data is kept after an invitation becomes private, and whether it is then deleted automatically</ToConfirm>.
        Order records are kept for as long as tax and accounting law requires.
      </p>

      <h2>Your choices and rights</h2>
      <ul>
        <li><strong>Hosts</strong> can edit their details and invitation from the dashboard, and can ask us to delete their account, invitations and the RSVPs collected for them.</li>
        <li><strong>Guests</strong> who want a reply corrected or removed can ask the host, or write to us with the invitation link and the name they used.</li>
        <li>Anyone can ask what personal information we hold about them, and ask for it to be corrected or erased, subject to what the law requires us to keep.</li>
      </ul>
      <p>
        Write to <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. We will respond within{' '}
        <ToConfirm>response time, in days</ToConfirm>.
      </p>

      <h2>Children</h2>
      <p>
        Accounts are for adults. Invitations for birthdays and baby showers may include a child&rsquo;s name or
        photograph; the host adding them is responsible for doing so with a parent&rsquo;s or guardian&rsquo;s
        consent.
      </p>

      <h2>Security</h2>
      <p>
        Data is sent over encrypted connections. Access to guest lists is restricted to the host who owns the
        invitation and to our staff when providing support. No online service can promise perfect security, so
        please tell us straight away if you believe your account has been misused.
      </p>

      <h2>Grievance Officer</h2>
      <p>
        If you have a concern about how your information is handled, contact our Grievance Officer:{' '}
        <ToConfirm>name, email address and phone number of the Grievance Officer</ToConfirm>.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If we change this policy we will update the date at the top of this page, and tell account holders by
        email about any change that materially affects them. See also our <Link href="/terms">Terms of Service</Link>.
      </p>
    </LegalPage>
  );
}
