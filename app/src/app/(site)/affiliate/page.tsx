import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { AffiliateForm } from '@/components/site/AffiliateForm';
import { ToConfirm } from '@/components/site/Legal';

export const metadata: Metadata = {
  title: 'Affiliate Programme',
  description:
    'Wedding planners, photographers, makeup artists and venues: recommend VideoGiri digital invitations to your clients and earn a commission on every paid plan.',
  alternates: { canonical: '/affiliate' },
};

const STEPS = [
  ['Apply', 'Tell us what you do and who you work with. It takes two minutes, and there is nothing to pay.'],
  ['Get approved', 'We review every application personally and reply on WhatsApp with everything you need to start referring.'],
  ['Earn on every booking', 'When a client you introduced buys a plan, the commission is credited to you.'],
];

const FOR_WHO = [
  ['i-calendar', 'Planners', 'Your clients need an invitation anyway. Hand them one that also collects the RSVPs you need for the caterer.'],
  ['i-camera', 'Photographers', 'Pre-wedding shoots look their best in a gallery wall guests actually open, not a WhatsApp forward.'],
  ['i-dress', 'Makeup artists and designers', 'You meet families months before the event, exactly when the invitation is being decided.'],
  ['i-map', 'Venues and banquet halls', 'Every invitation carries one-tap directions to your gate, so guests arrive without calling.'],
  ['i-star', 'Creators', 'Share designs your audience will love, with a live demo they can open on their phone.'],
  ['i-card', 'Card printers', 'Offer a digital companion to the printed card for guests abroad and last-minute changes.'],
];

export default function AffiliatePage() {
  return (
    <>
      <section className="page-head paper-grain">
        <div className="wrap">
          <span className="eyebrow" data-reveal>Affiliate programme</span>
          <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>Recommend us, and earn on every booking</h1>
          <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
            For the people families already trust with their celebrations — planners, photographers, makeup
            artists and venues. Introduce your clients to VideoGiri and earn a commission when they buy.
          </p>
          <div className="hero__actions" data-reveal style={{ ['--delay' as string]: '240ms', justifyContent: 'center', marginTop: 'var(--sp-5)' }}>
            <a className="btn" href="#apply">Apply to join</a>
            <Link className="btn btn--ghost" href="/templates">See the designs</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">How it works</span>
            <h2>Three steps, no paperwork to start</h2>
          </div>
          <div className="steps" data-stagger="110">
            {STEPS.map(([title, body]) => (
              <article className="step" key={title} data-reveal>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Who it suits</span>
            <h2>Made for the people behind the celebration</h2>
          </div>
          <div className="feat-grid" data-stagger="60">
            {FOR_WHO.map(([icon, title, body]) => (
              <article className="feat" key={title} data-reveal>
                <span className="feat__icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap-narrow">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">The terms</span>
            <h2>Commission and payouts</h2>
            <p className="lede">The programme terms are being finalised. They will be confirmed to you in writing when you are approved.</p>
          </div>
          <dl className="aff-terms" data-reveal>
            <div><dt>Commission</dt><dd><ToConfirm>commission rate — percentage or fixed amount per paid plan</ToConfirm></dd></div>
            <div><dt>Qualifying plans</dt><dd><ToConfirm>which plans earn commission (Signature, Royal, Bespoke)</ToConfirm></dd></div>
            <div><dt>How referrals are credited</dt><dd><ToConfirm>referral link, referral code, or manual attribution — and for how long after the first visit</ToConfirm></dd></div>
            <div><dt>Client discount</dt><dd><ToConfirm>whether referred clients receive a discount</ToConfirm></dd></div>
            <div><dt>Payouts</dt><dd><ToConfirm>payout schedule, minimum payout, and method (UPI or bank transfer)</ToConfirm></dd></div>
            <div><dt>Refunded orders</dt><dd><ToConfirm>whether commission is reversed when an order is refunded</ToConfirm></dd></div>
            <div><dt>Tax</dt><dd><ToConfirm>TDS deduction and documents required (PAN, GSTIN if registered)</ToConfirm></dd></div>
          </dl>
        </div>
      </section>

      <section className="section" id="apply" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap contact-grid">
          <div data-reveal>
            <div className="section-head">
              <span className="eyebrow">Apply</span>
              <h2 style={{ marginTop: 'var(--sp-3)' }}>Join the programme</h2>
              <p className="lede" style={{ marginTop: 'var(--sp-3)' }}>
                Tell us a little about your work. We read every application and reply on WhatsApp.
              </p>
            </div>
            <p className="form-note" style={{ marginTop: 'var(--sp-4)' }}>
              We use these details only to review your application and contact you about it. See our{' '}
              <Link href="/privacy" style={{ color: 'var(--gold-700)' }}>Privacy Policy</Link>.
            </p>
          </div>
          <div data-reveal style={{ ['--delay' as string]: '120ms' }}>
            <AffiliateForm />
          </div>
        </div>
      </section>
    </>
  );
}
