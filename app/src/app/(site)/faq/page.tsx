import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { CONTACT } from '@/lib/types';

export const metadata: Metadata = {
  title: 'FAQs',
  description:
    'Answers to common questions about VideoGiri wedding invitation websites — delivery time, RSVP lists, editing after sending, languages, hosting and payment.',
};

const GROUPS: [string, [string, string][]][] = [
  ['Getting started', [
    ['What do you need from us to begin?', 'Names, the ceremony schedule with venues and timings, a few photographs, and the template you like. You can fill all of that into the editor yourself, or send it over WhatsApp and we will do it.'],
    ['How long does it take?', 'If you build it yourself, minutes. If you hand it to us, a first draft reaches you within 24 working hours.'],
    ['Do we have to pay before seeing anything?', 'No. Create it, preview it in full, and pay only when you are ready to publish.'],
    ['Do we have to use an editor ourselves?', 'Only if you want to. Send the details over WhatsApp and our designers set everything up. You review and approve.'],
  ]],
  ['Using your invitation', [
    ['Can we change details after sending it to guests?', 'Yes, and this is the main reason couples move away from print. Edit it from your dashboard and it goes live at once. The link never changes, so anyone who already has it will see the new details.'],
    ['Do guests need to install anything?', 'No. It opens in any phone browser straight from WhatsApp. It is built to load quickly even on a weak connection, and works equally well for guests abroad.'],
    ['How do we get the RSVP list?', 'Your dashboard shows every response with name, phone number, headcount and message, downloadable as a CSV for your caterer and venue.'],
    ['Can we close RSVPs?', 'Yes. Flip the RSVP switch off in your dashboard and the form stops accepting responses, while the invitation stays readable.'],
    ['Will it look right when shared on WhatsApp?', 'Yes. Every published invitation is rendered on the server with your names, date and venue in the preview card, so the link looks like an invitation and not a bare URL.'],
  ]],
  ['Design and languages', [
    ['Can you add Hindi, Punjabi or Tamil text?', 'Yes. We regularly set invitations in Hindi, Punjabi, Gujarati, Marathi, Tamil, Telugu and Bengali, either alongside English or on their own.'],
    ['Can you match our printed card?', 'Often, yes. Send us a photograph of the card and we will carry the palette, motifs and typefaces across. For an exact match, choose the Bespoke plan.'],
    ['How many photographs can we include?', 'Six on Signature, up to twenty on Royal, and as many as the design supports on Bespoke. We optimise every image so the page still loads quickly.'],
    ['Can we have background music?', 'Yes, on the Royal and Bespoke plans. Guests can mute it at any time, and it never plays until they open the invitation.'],
  ]],
  ['Payment and hosting', [
    ['How long does my link stay live?', 'Two years from the day it is published, included in the price. We will remind you before it expires and renewal is nominal.'],
    ['Is there a monthly fee?', 'None. It is a single payment, with hosting included for the first two years.'],
    ['What payment methods do you accept?', 'UPI, bank transfer and all major cards. You receive a GST invoice for every order.'],
    ['Can we use our own domain name?', 'Yes, on the Bespoke plan. If you already own a domain we will point it at your invitation; otherwise we can register one for you.'],
  ]],
];

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: GROUPS.flatMap(([, items]) =>
      items.map(([q, a]) => ({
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
          <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>Everything couples ask us</h1>
          <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
            If your question is not here, message us on WhatsApp — someone from the design team
            will answer, usually within the hour.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--sp-5)' }}>
        <div className="wrap-narrow">
          {GROUPS.map(([heading, items]) => (
            <div key={heading} style={{ marginBottom: 'var(--sp-7)' }}>
              <h2 data-reveal>{heading}</h2>
              <div className="faq" data-reveal>
                {items.map(([q, a]) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p className="faq__a">{a}</p>
                  </details>
                ))}
              </div>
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
              href={`https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent('Hi VideoGiri, I have a question about wedding invitation websites.')}`}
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
