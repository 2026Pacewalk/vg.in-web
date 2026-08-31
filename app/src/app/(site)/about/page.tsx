import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'About VideoGiri',
  description:
    'VideoGiri has designed digital invitations from Zirakpur, Punjab since 2016 — over a lakh video invites, e-cards and wedding invitation websites for Indian families.',
};

const STATS = [
  ['1,00,000+', 'Invites delivered'],
  ['4.9 / 5', 'Couple rating'],
  ['10 years', 'Of practice'],
  ['Zirakpur', 'Where we work'],
];

const VALUES = [
  ['i-orn', 'It has to look right', 'Indian weddings have their own visual language — the motifs, the colours, the way a name sits on a page. We draw ours by hand rather than pulling from a stock library.'],
  ['i-clock', 'It has to be fast', 'Weddings do not wait. You can publish in minutes yourself, and anything you hand to us is turned around the same day.'],
  ['i-leaf', 'It should not cost the earth', 'A digital invitation replaces hundreds of printed cards and the courier runs that go with them. That has always been the quiet argument for doing it this way.'],
];

export default function AboutPage() {
  return (
    <>
      <section className="page-head paper-grain">
        <div className="wrap">
          <span className="eyebrow" data-reveal>Our story</span>
          <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>
            Invitations, made in Punjab
            <br />
            since 2016
          </h1>
          <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
            VideoGiri began with a simple idea — that the first thing a family shares about their
            wedding should feel as considered as the wedding itself.
          </p>
        </div>
      </section>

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

      <section className="section">
        <div className="wrap-narrow" data-reveal>
          <div className="rule-orn"><Icon name="i-lotus" /></div>
          <h2 className="center" style={{ marginBottom: 'var(--sp-4)' }}>How we got here</h2>
          <div style={{ display: 'grid', gap: 'var(--sp-3)' }}>
            <p className="lede">
              In 2016 we were animating video invitations for a handful of families around
              Chandigarh. The card was already printed; ours was the version that actually reached
              the cousins in Toronto and the college friends in Bangalore.
            </p>
            <p className="lede">
              Ten years and more than a lakh invitations later, the job has not really changed. A
              family tells us about their celebration, and we find the most beautiful way to pass
              that on — as a video, an e-card, or increasingly, as a website that holds the whole
              week in a single link.
            </p>
            <p className="lede">
              We work out of Zirakpur, just outside Chandigarh, as part of Pacewalk. Every
              template is drawn here, and there is always a real designer on the other end of the
              chat if you would rather we set the whole thing up for you.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">What we care about</span>
            <h2>Three things we refuse to compromise on</h2>
          </div>
          <div className="feat-grid" data-stagger="70">
            {VALUES.map(([icon, title, body]) => (
              <article className="feat" key={title} data-reveal>
                <span className="feat__icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band paper-grain">
        <div className="wrap">
          <span className="cta-band__orn" data-reveal><Icon name="i-diya-lit" /></span>
          <h2 data-reveal>Let&rsquo;s design yours</h2>
          <p className="lede" data-reveal>
            Tell us about your celebration and we will show you what it could look like — before
            you pay anything.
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
