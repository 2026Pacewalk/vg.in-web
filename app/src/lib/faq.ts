/**
 * FAQ content, shared by /faq and the preview on the home page.
 *
 * Answers are plain strings because they are also emitted as FAQPage JSON-LD.
 * Anything that needs a link carries it separately, rendered after the answer.
 * Mark an item `home: true` to include it in the home page preview.
 */

export interface FaqItem {
  q: string;
  a: string;
  link?: { href: string; label: string };
  home?: boolean;
}

export interface FaqGroup {
  heading: string;
  items: FaqItem[];
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    heading: 'Getting started',
    items: [
      { q: 'What do you need from us to begin?', a: 'Names, the ceremony schedule with venues and timings, a few photographs, and the template you like. You can fill all of that into the editor yourself, or send it over WhatsApp and we will do it.', home: true },
      { q: 'Which occasions do you make invitations for?', a: 'Weddings, engagements, birthdays, anniversaries, housewarmings and baby showers. The templates page lets you browse designs by occasion.', link: { href: '/templates', label: 'Browse templates' }, home: true },
      { q: 'How long does it take?', a: 'If you build it yourself, minutes. If you hand it to us, a first draft reaches you within 24 working hours.' },
      { q: 'Do we have to pay before seeing anything?', a: 'No. Create it, preview it in full, and pay only when you are ready to publish.' },
      { q: 'Do we have to use an editor ourselves?', a: 'Only if you want to. Send the details over WhatsApp and our designers set everything up. You review and approve.' },
    ],
  },
  {
    heading: 'Using your invitation',
    items: [
      { q: 'Can we change details after sending it to guests?', a: 'Yes — as often as you like, right up to the event. Edit it from your dashboard and it goes live at once. The link never changes, so anyone who already has it will see the new details.', home: true },
      { q: 'Is there a limit on how many guests we can invite?', a: 'No. Every plan includes unlimited guests: share the link as widely as you like, and every RSVP is recorded however many arrive.', home: true },
      { q: 'Do guests need to install anything?', a: 'No. It opens in any phone browser straight from WhatsApp. It is built to load quickly even on a weak connection, and works equally well for guests abroad.' },
      { q: 'How do we get the RSVP list?', a: 'Your dashboard shows every response with name, phone number, headcount and message, downloadable as a CSV for your caterer and venue.' },
      { q: 'Can we close RSVPs?', a: 'Yes. Flip the RSVP switch off in your dashboard and the form stops accepting responses, while the invitation stays readable.' },
      { q: 'Will it look right when shared on WhatsApp?', a: 'Yes. Every published invitation is rendered on the server with your names, date and venue in the preview card, so the link looks like an invitation and not a bare URL.' },
      { q: 'What happens to our invitation after the event?', a: 'It stays open to guests until 90 days after your event — counted from the last ceremony, if there are several — then becomes private automatically, so your names, venues and photographs are not left on the open web. You keep full access from your dashboard, including your RSVP list.', home: true },
    ],
  },
  {
    heading: 'Design and languages',
    items: [
      { q: 'Can you add Hindi, Punjabi or Tamil text?', a: 'Yes. We regularly set invitations in Hindi, Punjabi, Gujarati, Marathi, Tamil, Telugu and Bengali, either alongside English or on their own.' },
      { q: 'Can you match our printed card?', a: 'Often, yes. Send us a photograph of the card and we will carry the palette, motifs and typefaces across. For an exact match, choose the Bespoke plan.' },
      { q: 'How many photographs can we include?', a: 'Six on Signature, up to twenty on Royal, and as many as the design supports on Bespoke. We optimise every image so the page still loads quickly.' },
      { q: 'Can we have background music?', a: 'Yes, on the Royal and Bespoke plans. Guests can mute it at any time, and it never plays until they open the invitation.' },
    ],
  },
  {
    heading: 'Payment and refunds',
    items: [
      { q: 'Is there a monthly fee?', a: 'None. Every plan is a single one-time payment — no subscription and nothing to renew.' },
      { q: 'What payment methods do you accept?', a: 'Payments are processed securely by Razorpay. You can pay by UPI, credit or debit card, or netbanking.', home: true },
      { q: 'Can we get a refund?', a: 'Our refund policy sets out when a payment can be refunded and how to ask for one.', link: { href: '/refund', label: 'Read the refund policy' } },
      { q: 'Can we use our own domain name?', a: 'Yes, on the Bespoke plan. If you already own a domain we will point it at your invitation; otherwise we can register one for you.' },
    ],
  },
];

/** The subset shown on the home page, in page order. */
export const HOME_FAQS: FaqItem[] = FAQ_GROUPS.flatMap((g) => g.items).filter((i) => i.home);
