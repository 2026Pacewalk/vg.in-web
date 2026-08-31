import type { InviteContent } from '@/lib/types';

/** Sections a couple may switch off. */
export const OPTIONAL_SECTIONS: [SectionKey, string, string][] = [
  ['countdown', 'Countdown', 'The days-hours-minutes clock'],
  ['story', 'Your story', 'How you met, and the hashtag'],
  ['gallery', 'Gallery', 'Photographs and captions'],
  ['essentials', 'Guest essentials', 'Dress code, stay, travel'],
  ['registry', 'Gift registry', 'Only shown if you have filled it in'],
  ['wishes', 'Wishes wall', 'Blessings you have approved'],
];

export type SectionKey =
  | 'countdown'
  | 'story'
  | 'gallery'
  | 'essentials'
  | 'registry'
  | 'wishes';

/**
 * Whether a section should render.
 *
 * Sections are switched off, not reordered. These eight designs take meaning
 * from their sequence — Crimson Royale runs as Acts I to IV, Grand Celebration
 * as Day 1 to Day 3 — and letting the gallery be dragged above the ceremonies
 * would produce a card that looks broken. What a couple genuinely needs is to
 * drop what does not apply: no photographs yet, no gift registry.
 *
 * Default is on, so an invitation created before this existed is unchanged.
 */
export function useSections(content: InviteContent) {
  const hidden = new Set(content.hidden ?? []);
  return (key: SectionKey) => !hidden.has(key);
}
