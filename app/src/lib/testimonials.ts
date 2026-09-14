/**
 * Customer testimonials for the home page.
 *
 * Only add quotes a real customer actually gave, with their permission to
 * publish their name. Never paraphrase into something they did not say, and
 * never write placeholder quotes — the section renders nothing while this list
 * is empty, so there is no need for filler.
 *
 * To add one, append an entry such as:
 *
 *   { quote: 'Their words, verbatim.', name: 'Their names as they agreed', city: 'Ludhiana', occasion: 'Wedding' }
 *
 * Keep the written consent (a WhatsApp message is fine) alongside the order.
 */

export interface Testimonial {
  /** The customer's words, verbatim. */
  quote: string;
  /** Name(s) exactly as the customer agreed to have them shown. */
  name: string;
  city?: string;
  occasion?: string;
}

export const TESTIMONIALS: Testimonial[] = [];
