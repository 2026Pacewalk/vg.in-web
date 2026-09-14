import type { InviteContent, Occasion, TemplateDef } from './types';

/**
 * The occasions VideoGiri makes invitations for. Every template belongs to one,
 * and so does every invitation made from it. Wedding is the default, so the
 * existing catalogue and every invitation saved before occasions existed keep
 * reading exactly as they did.
 */
export const OCCASIONS: readonly Occasion[] = [
  'wedding', 'engagement', 'birthday', 'anniversary', 'housewarming', 'baby-shower',
];

export function isOccasion(value: unknown): value is Occasion {
  return typeof value === 'string' && (OCCASIONS as readonly string[]).includes(value);
}

interface OccasionCopy {
  /** "Wedding Invitation" — the gallery selector and page headings. */
  label: string;
  /** "Wedding" — chips, empty states, calendar titles. */
  short: string;
  /** Editor labels for the two name fields. The second may be optional. */
  nameLabels: [string, string];
  /** Editor label for the human-readable date. */
  dateLabel: string;
  /** Section heading above the name fields in the editor. */
  peopleHeading: string;
  /** The sentence a page title, a share message and a calendar entry build on. */
  headline: (a: string, b: string) => string;
  /** The main-day entry in the add-to-calendar list. */
  dayLabel: string;
  /** Used when the names do not make a usable link. */
  slugFallback: string;
}

const pair = (a: string, b: string) => (b ? `${a} & ${b}` : a);

export const OCCASION_COPY: Record<Occasion, OccasionCopy> = {
  wedding: {
    label: 'Wedding Invitation', short: 'Wedding',
    nameLabels: ['First name', 'Partner’s name'], dateLabel: 'Wedding date (as shown)',
    peopleHeading: 'The couple',
    headline: (a, b) => `${pair(a, b)} are getting married`,
    dayLabel: 'The wedding day', slugFallback: 'our-wedding',
  },
  engagement: {
    label: 'Engagement Invitation', short: 'Engagement',
    nameLabels: ['First name', 'Partner’s name'], dateLabel: 'Engagement date (as shown)',
    peopleHeading: 'The couple',
    headline: (a, b) => `${pair(a, b)} are getting engaged`,
    dayLabel: 'The engagement', slugFallback: 'our-engagement',
  },
  birthday: {
    label: 'Birthday Invitation', short: 'Birthday',
    nameLabels: ['Birthday star’s name', 'Hosted by (optional)'], dateLabel: 'Party date (as shown)',
    peopleHeading: 'The birthday star',
    headline: (a) => `${a}’s birthday celebration`,
    dayLabel: 'The birthday party', slugFallback: 'birthday',
  },
  anniversary: {
    label: 'Anniversary Invitation', short: 'Anniversary',
    nameLabels: ['First name', 'Partner’s name'], dateLabel: 'Celebration date (as shown)',
    peopleHeading: 'The couple',
    headline: (a, b) => `${pair(a, b)}’s anniversary celebration`,
    dayLabel: 'The anniversary celebration', slugFallback: 'anniversary',
  },
  housewarming: {
    label: 'Housewarming Invitation', short: 'Housewarming',
    nameLabels: ['Family name', 'Hosts (optional)'], dateLabel: 'Griha pravesh date (as shown)',
    peopleHeading: 'The family',
    headline: (a) => `The ${a} family’s housewarming`,
    dayLabel: 'The housewarming', slugFallback: 'housewarming',
  },
  'baby-shower': {
    label: 'Baby Shower Invitation', short: 'Baby Shower',
    nameLabels: ['Mom-to-be', 'Partner (optional)'], dateLabel: 'Baby shower date (as shown)',
    peopleHeading: 'The parents-to-be',
    headline: (a, b) => `A baby shower for ${pair(a, b)}`,
    dayLabel: 'The baby shower', slugFallback: 'baby-shower',
  },
};

export function occasionOf(content: Pick<InviteContent, 'occasion'>): Occasion {
  return isOccasion(content.occasion) ? content.occasion : 'wedding';
}

export function templateOccasion(template: Pick<TemplateDef, 'occasion'>): Occasion {
  return isOccasion(template.occasion) ? template.occasion : 'wedding';
}

/** "Ishaan & Anaya are getting married", "Aarav’s birthday celebration"… */
export function headline(content: InviteContent): string {
  return OCCASION_COPY[occasionOf(content)].headline(content.a, content.b);
}

/** The line a guest forwards on WhatsApp. */
export function shareLine(content: InviteContent, url: string): string {
  return `${headline(content)} on ${content.human}. Here is the invitation: ${url}`;
}

/** The names as a card shows them: a pair for couples, one name otherwise. */
export function displayNames(content: Pick<InviteContent, 'a' | 'b' | 'occasion'>): string {
  const o = isOccasion(content.occasion) ? content.occasion : 'wedding';
  if (o === 'birthday') return content.a;
  if (o === 'housewarming') return `The ${content.a} family`;
  return pair(content.a, content.b);
}
