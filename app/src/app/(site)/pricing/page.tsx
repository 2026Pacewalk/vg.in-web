import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { PLANS } from '@/lib/types';
import { planPriceInr } from '@/lib/plans';
import { PRIVATE_AFTER_DAYS } from '@/lib/expiry';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'VideoGiri wedding invitation website pricing. Signature ₹999, Royal ₹2,499, Bespoke ₹5,899. One payment, no subscription.',
};

const INCLUDED = [
  ['i-clock', 'Live in minutes', 'Build it yourself in the editor, or send your details and we will set it up within 24 working hours.'],
  ['i-globe', 'Hosting included', `Your link stays live until ${PRIVATE_AFTER_DAYS} days after the celebration, at no extra cost. Then it goes private, and you keep it in your dashboard.`],
  ['i-rsvp', 'Unlimited guests', 'Share with fifty people or five thousand. There is no per-guest charge, ever.'],
  ['i-phone', 'WhatsApp support', 'A real designer on chat, not a ticket queue. Most changes are done the same day.'],
  ['i-map', 'Maps on every venue', 'Each ceremony links straight into Google Maps so nobody has to call and ask.'],
  ['i-globe', 'Any Indian language', 'Hindi, Punjabi, Gujarati, Marathi, Tamil, Telugu or Bengali — alongside English or on their own.'],
];

const FAQS = [
  ['Do I pay before seeing anything?', 'No. Create your invitation and preview it in full first. You pay only when you are ready to publish and share it.'],
  ['Is there a monthly fee?', `None. It is a single payment, and hosting is included until ${PRIVATE_AFTER_DAYS} days after the celebration.`],
  ['How many changes are included?', 'On Signature, three rounds of designer edits — though you can edit it yourself any time. On Royal and Bespoke, unlimited.'],
  ['Can I upgrade later?', 'Yes. If you start on Signature and later want the interactive opening or the RSVP dashboard, you pay only the difference.'],
  ['What payment methods do you accept?', 'UPI, cards and netbanking, through Razorpay. [To confirm: whether a GST invoice is issued for every order]'],
];

export default function PricingPage() {
  return (
    <>
      <section className="page-head paper-grain">
        <div className="wrap">
          <span className="eyebrow" data-reveal>Pricing</span>
          <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>One payment. No subscription.</h1>
          <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
            Every plan includes unlimited guests and a live RSVP list. Your invitation stays live until {PRIVATE_AFTER_DAYS} days after the celebration, then goes private — you keep access in your dashboard.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--sp-4)' }}>
        <div className="wrap">
          <div className="plans" data-stagger="90">
            {PLANS.map((plan) => (
              <article className={`plan${plan.featured ? ' plan--featured' : ''}`} key={plan.id} data-reveal>
                {plan.featured && <span className="plan__flag">Most chosen</span>}
                <h3 className="plan__name">{plan.name}</h3>
                <p className="plan__price">
                  ₹{plan.priceInr.toLocaleString('en-IN')} <small>one-time</small>
                </p>
                <p className="plan__note">{plan.note}</p>
                <ul className="plan__list">
                  {plan.features.map((f) => (
                    <li key={f}><Icon name="i-check" />{f}</li>
                  ))}
                </ul>
                <Link
                  className={`btn btn--block ${plan.featured ? 'btn--gold' : 'btn--ghost'}`}
                  href={`/signup?plan=${plan.id}`}
                >
                  Choose {plan.name}
                </Link>
              </article>
            ))}
          </div>
          <p className="center form-note" style={{ marginTop: 'var(--sp-4)' }} data-reveal>
            Signature is priced by the design you choose, from ₹{planPriceInr('signature').toLocaleString('en-IN')}. Start there and move to Royal later by paying only the difference.
          </p>
          <p className="center form-note" data-reveal>
            [To confirm: whether prices include GST]
          </p>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Included in every plan</span>
            <h2>What you always get</h2>
          </div>
          <div className="feat-grid" data-stagger="60">
            {INCLUDED.map(([icon, title, body]) => (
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
            <span className="eyebrow">Before you buy</span>
            <h2>Common questions</h2>
          </div>
          <div className="faq" data-reveal>
            {FAQS.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p className="faq__a">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band paper-grain">
        <div className="wrap">
          <span className="cta-band__orn" data-reveal><Icon name="i-diya-lit" /></span>
          <h2 data-reveal>See it before you decide</h2>
          <p className="lede" data-reveal>
            Build your invitation and preview it in full. Pay only when you publish.
          </p>
          <div className="cta-band__actions" data-reveal>
            <Link className="btn btn--gold" href="/signup">Start my invitation</Link>
            <Link className="btn btn--onDark" href="/templates">Browse templates</Link>
          </div>
        </div>
      </section>
    </>
  );
}
