import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { TemplateGallery } from '@/components/site/TemplateGallery';
import { TEMPLATES } from '@/lib/templates';
import { PLANS } from '@/lib/types';

const STATS = [
  ['1,00,000+', 'Invites delivered'],
  ['4.9 / 5', 'Couple rating'],
  ['24 hrs', 'Typical turnaround'],
  ['Since 2016', 'Crafting digital invites'],
];

const STEPS = [
  ['Choose a design', 'Browse the collection and open any template as a full live demo on your phone — exactly what your guests will see. No sign-up, no card.'],
  ['Make it yours', 'Sign up and fill in your names, ceremonies, venues and photos in the editor. Or send them over WhatsApp and we will set it up for you.'],
  ['Share your link', 'Publish and you get a private link plus a WhatsApp-ready preview card. Forward it to the family group and watch the RSVPs arrive.'],
];

const FEATURES = [
  ['i-users', 'One invitation, many guest lists', 'Send the office a link showing only the reception, and family a link with the whole week. Each list is separate, and every RSVP records which one it came through.'],
  ['i-rsvp', 'RSVP that actually works', 'Guests confirm in two taps. You get a running list with phone numbers, headcount and notes — exportable to CSV for your caterer.'],
  ['i-calendar', 'Every ceremony, in order', 'Mehendi, Haldi, Sangeet, Shaadi, Reception, Vidaai — each with its own time, dress code and directions.'],
  ['i-map', 'One-tap directions', 'Every venue links straight into Google Maps, so nobody calls you asking where the banquet hall is.'],
  ['i-eye', 'A passcode, if you want one', 'Turn it on and guests must enter a code before the invitation opens. The WhatsApp preview then shows nothing about your wedding.'],
  ['i-clock', 'Live countdown', 'A ticking counter to the muhurat that builds anticipation every time someone reopens the link.'],
  ['i-camera', 'Your photo gallery', 'Pre-wedding shoots, family portraits and the proposal — presented as a gallery wall, not an attachment.'],
  ['i-globe', 'Edit after sending', 'Venue changed? Time moved? Update it yourself and the link refreshes instantly for everyone.'],
  ['i-chart', 'You can see it working', 'Views on your invitation and responses as they arrive, with headcount per ceremony — not a guess the week before.'],
];

/**
 * A category comparison rather than a callout at any one competitor — the
 * claims are about the common feature set, and the footnote says so.
 */
const VS_SITES: [string, boolean, string][] = [
  ['A link guests open instantly', true, 'Everyone does this'],
  ['Culture-specific designs', true, 'Everyone does this'],
  ['Edit after you have sent it', true, 'Most do this'],
  ['RSVP collected and tracked for you', false, 'Most sell a page, not a guest list'],
  ['Separate links per guest list', false, 'Rare, and rarely tied to RSVP'],
  ['Headcount per ceremony, measured', false, 'You are counting on WhatsApp'],
  ['CSV export for your caterer', false, 'Not offered'],
  ['Passcode-protected invitation', false, 'Not offered'],
  ['Stays live for two years', false, 'Many expire after the wedding'],
];

const COMPARE: [string, string, string, string][] = [
  ['Track who is coming', 'Phone calls', 'Phone calls', 'Live RSVP list'],
  ['Change a venue or time', 'Reprint everything', 'Resend to everyone', 'Updates instantly'],
  ['Directions to each venue', 'Written address', 'Written address', 'One-tap Maps'],
  ['Countdown & photo gallery', '—', '—', 'Included'],
  ['Share with 500 guests', 'Courier & cost per card', 'Free', 'Free — one link'],
  ['Cost for 500 guests', '₹25,000+', '₹1,500 approx', 'From ₹999 total'],
];

const QUOTES = [
  ['We sent one link to the family group and by night we knew exactly how many were coming for Sangeet. My mother stopped calling people to confirm.', 'Ritika & Aman', 'Ludhiana'],
  ['The lotus opening made my cousins record their screens and send it back to us. Nobody had seen an invitation do that before.', 'Shreya & Nikhil', 'Jaipur'],
  ['Our venue changed eleven days before the wedding. One message and the link was corrected. No reprinting, no panic.', 'Harleen & Gurjot', 'Chandigarh'],
];

const FAQS = [
  ['How long does my invitation link stay live?', 'Two years from the day we publish it, included in the price. Most couples keep it as a keepsake well past the wedding — we will remind you before it expires and renewal is nominal.'],
  ['Can we change details after sending it to guests?', 'Yes, and this is the main reason couples move away from print. Edit it yourself from your dashboard and it goes live at once. The link never changes, so anyone who already has it sees the updated details.'],
  ['Do guests need to install anything?', 'No. It opens in any phone browser straight from WhatsApp. It is built to load quickly even on a weak connection, and works equally well for guests abroad.'],
  ['Can you add Hindi, Punjabi or Tamil text?', 'Yes. We regularly set invitations in Hindi, Punjabi, Gujarati, Marathi, Tamil, Telugu and Bengali, either alongside English or on their own.'],
  ['How do we get the RSVP list?', 'Your dashboard shows every response with name, phone number, headcount and message, downloadable as a CSV for your caterer and venue.'],
  ['What do you need from us to start?', 'Names, the ceremony schedule with venues, a few photographs, and your preferred template. That is enough to publish.'],
];

export default function HomePage() {
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero paper-grain">
        <Icon name="i-mandala" className="hero__mandala" />
        <div className="wrap hero__inner">
          <div className="hero__copy">
            <span className="eyebrow" data-reveal>Wedding Invitation Websites</span>
            <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>
              The modern way to invite
              <em className="foil">everyone you love</em>
            </h1>
            <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
              A living invitation your guests open in one tap — every ceremony, every direction,
              every photograph in one beautiful link. They RSVP in seconds. You watch the list
              fill up.
            </p>
            <div className="hero__actions" data-reveal style={{ ['--delay' as string]: '240ms' }}>
              <Link className="btn" href="/templates">Browse Templates</Link>
              <Link className="btn btn--ghost" href="/preview/royal-lotus">See Royal Lotus Live</Link>
            </div>
            <div className="hero__trust" data-reveal style={{ ['--delay' as string]: '320ms' }}>
              <span className="stars" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => <Icon name="i-star" key={i} />)}
              </span>
              <span><strong>4.9 / 5</strong> from couples across India</span>
              <span>·</span>
              <span><strong>1,00,000+</strong> invitations delivered since 2016</span>
            </div>
          </div>

          <div className="hero__stage" data-reveal style={{ ['--delay' as string]: '200ms' }}>
            <span className="hero__spark" aria-hidden="true" />
            <span className="hero__spark" aria-hidden="true" />
            <span className="hero__spark" aria-hidden="true" />
            <div className="phone">
              <div className="phone__notch" />
              <div className="phone__screen">
                <div className="phone__content">
                  <span className="phone__deco"><Icon name="i-lotus" /></span>
                  <span className="phone__label">Together with their families</span>
                  <span className="phone__names">
                    Siya<span>&amp;</span>Kabir
                  </span>
                  <span className="phone__date">14 · December · 2026 · Udaipur</span>
                  <span className="phone__pill">Tap to open</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="proof">
        <div className="wrap">
          <ul className="proof__grid" data-stagger="90">
            {STATS.map(([n, l]) => (
              <li key={l} data-reveal>
                <span className="proof__num">{n}</span>
                <span className="proof__lbl">{l}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Templates ---------- */}
      <section className="section" id="templates">
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Choose your design</span>
            <h2>Templates built for Indian weddings</h2>
            <p className="lede">
              Every design is mobile-first, loads in under two seconds on patchy 4G, and carries
              your ceremonies, directions and RSVP in one link.
            </p>
          </div>
          <TemplateGallery templates={TEMPLATES} />
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="section" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">How it works</span>
            <h2>Your invitation, live in minutes</h2>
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

      {/* ---------- Features ---------- */}
      <section className="section">
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">What&rsquo;s inside</span>
            <h2>Everything a paper card cannot do</h2>
          </div>
          <div className="feat-grid" data-stagger="60">
            {FEATURES.map(([icon, title, body]) => (
              <article className="feat" key={title} data-reveal>
                <span className="feat__icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Compare ---------- */}
      <section className="section" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Compare</span>
            <h2>Paper card, PDF, or a living invitation</h2>
          </div>
          <div className="compare-scroll" data-reveal>
            <table className="compare">
              <thead>
                <tr>
                  <th scope="col">&nbsp;</th>
                  <th scope="col">Printed card</th>
                  <th scope="col">PDF on WhatsApp</th>
                  <th scope="col" className="col-vg">VideoGiri website</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([label, a, b, c]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td className="no">{a}</td>
                    <td className={b === 'Free' ? 'col-vg yes' : 'no'}>{b}</td>
                    <td className="col-vg yes">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------- Versus other invite sites ---------- */}
      <section className="section">
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">The difference</span>
            <h2>Most invite sites stop at the page</h2>
            <p className="lede">
              A beautiful link is the easy half. The hard half is knowing who is coming to
              which ceremony — and that is the half we built.
            </p>
          </div>

          <div className="compare-scroll" data-reveal>
            <table className="compare">
              <thead>
                <tr>
                  <th scope="col">&nbsp;</th>
                  <th scope="col" className="col-vg">VideoGiri</th>
                  <th scope="col">Typical invite websites</th>
                </tr>
              </thead>
              <tbody>
                {VS_SITES.map(([label, shared, theirs]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td className="col-vg yes">Yes</td>
                    <td className={shared ? '' : 'no'}>{theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="center form-note" style={{ marginTop: 'var(--sp-4)' }} data-reveal>
            Compared against the common feature set of Indian wedding-invitation website
            sellers in 2026. Individual products vary — do check before you buy.
          </p>
        </div>
      </section>

      {/* ---------- Pricing ---------- */}
      <section className="section" id="pricing">
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Simple pricing</span>
            <h2>One payment. No subscription.</h2>
            <p className="lede">
              Every plan includes hosting for two years, unlimited guests, and a live RSVP list.
            </p>
          </div>
          <div className="plans" data-stagger="90">
            {PLANS.map((plan) => (
              <article
                className={`plan${plan.featured ? ' plan--featured' : ''}`}
                key={plan.id}
                data-reveal
              >
                {plan.featured && <span className="plan__flag">Most chosen</span>}
                <h3 className="plan__name">{plan.name}</h3>
                <p className="plan__price">
                  ₹{plan.priceInr.toLocaleString('en-IN')} <small>one-time</small>
                </p>
                <p className="plan__note">{plan.note}</p>
                <ul className="plan__list">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <Icon name="i-check" />
                      {f}
                    </li>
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
        </div>
      </section>

      {/* ---------- Testimonials ---------- */}
      <section className="section" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Kind words</span>
            <h2>Loved by couples and their mothers</h2>
          </div>
          <div className="quotes" data-stagger="90">
            {QUOTES.map(([text, who, city]) => (
              <blockquote className="quote" key={who} data-reveal>
                <p>{text}</p>
                <footer className="quote__who">
                  <strong>{who}</strong> {city}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section">
        <div className="wrap-narrow">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Questions</span>
            <h2>Everything couples ask us</h2>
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

      {/* ---------- CTA ---------- */}
      <section className="cta-band paper-grain">
        <div className="wrap">
          <span className="cta-band__orn" data-reveal><Icon name="i-diya-lit" /></span>
          <h2 data-reveal>Shubh aarambh — let&rsquo;s begin</h2>
          <p className="lede" data-reveal>
            Create your invitation in minutes. See it live before you pay a rupee.
          </p>
          <div className="cta-band__actions" data-reveal>
            <Link className="btn btn--gold" href="/signup">Start my invitation</Link>
            <Link className="btn btn--onDark" href="/preview/royal-lotus">Open the live demo</Link>
          </div>
        </div>
      </section>
    </>
  );
}
