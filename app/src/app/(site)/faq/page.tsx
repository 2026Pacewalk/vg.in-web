import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { FaqList } from '@/components/site/FaqList';
import { FAQ_GROUPS } from '@/lib/faq';
import { CONTACT } from '@/lib/types';

export const metadata: Metadata = {
  title: 'FAQs',
  description:
    'Answers to common questions about VideoGiri digital invitations — occasions, RSVP lists, editing after sending, unlimited guests, payment, refunds and what happens after the event.',
};

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap(({ items }) =>
      items.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="page-head paper-grain">
        <div className="wrap">
          <span className="eyebrow" data-reveal>Questions</span>
          <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>Everything families ask us</h1>
          <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
            If your question is not here, message us on WhatsApp — someone from the design team
            will answer, usually within the hour.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--sp-5)' }}>
        <div className="wrap-narrow">
          {FAQ_GROUPS.map(({ heading, items }) => (
            <div key={heading} style={{ marginBottom: 'var(--sp-7)' }}>
              <h2 data-reveal>{heading}</h2>
              <FaqList items={items} />
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band paper-grain">
        <div className="wrap">
          <span className="cta-band__orn" data-reveal><Icon name="i-diya-lit" /></span>
          <h2 data-reveal>Still have a question?</h2>
          <p className="lede" data-reveal>Message us on WhatsApp and a designer will answer directly.</p>
          <div className="cta-band__actions" data-reveal>
            <a
              className="btn btn--gold"
              href={`https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent('Hi VideoGiri, I have a question about digital invitations.')}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on WhatsApp
            </a>
            <Link className="btn btn--onDark" href="/contact">Send an enquiry</Link>
          </div>
        </div>
      </section>
    </>
  );
}
