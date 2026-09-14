import type { InviteContent } from '@/lib/types';

/**
 * Days after the last ceremony that an invitation stays public. After that it
 * is a family's private record, not a page for anyone with an old link.
 */
export const PRIVATE_AFTER_DAYS = 90;

const DAY_MS = 86_400_000;

/**
 * When the celebration ends: the later of the main date and the end of each
 * dated ceremony. Null when nothing parses — an invitation with no usable
 * date never goes private on its own.
 */
export function invitationEndsAt(content: InviteContent): Date | null {
  const ends: number[] = [];

  const main = new Date(content.iso).getTime();
  if (!Number.isNaN(main)) ends.push(main);

  for (const ev of content.events ?? []) {
    if (!ev.startsAt) continue;
    const start = new Date(ev.startsAt).getTime();
    if (!Number.isNaN(start)) ends.push(start + (ev.durationMins ?? 180) * 60_000);
  }

  return ends.length ? new Date(Math.max(...ends)) : null;
}

/** The moment the invitation stops being public, or null for never. */
export function privateFrom(content: InviteContent): Date | null {
  const end = invitationEndsAt(content);
  return end ? new Date(end.getTime() + PRIVATE_AFTER_DAYS * DAY_MS) : null;
}

export function isPastPrivateDate(content: InviteContent, now = new Date()): boolean {
  const from = privateFrom(content);
  return from !== null && now.getTime() > from.getTime();
}
