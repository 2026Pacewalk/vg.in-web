import type { InviteContent, EventItem } from '@/lib/types';

/**
 * Escapes a value for an iCalendar TEXT field: backslash first, then the
 * delimiters, then newlines. Order matters — escaping the backslash last
 * would double-escape everything already inserted.
 */
const esc = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

/** iCalendar wants UTC basic format: 20261214T130000Z */
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/**
 * Lines must not exceed 75 octets, folded with CRLF + a leading space.
 * Outlook is strict about this; Google is not, but we follow the spec.
 */
function fold(line: string): string {
  if (line.length <= 74) return line;
  const parts: string[] = [];
  let rest = line;
  parts.push(rest.slice(0, 74));
  rest = rest.slice(74);
  while (rest.length > 73) {
    parts.push(' ' + rest.slice(0, 73));
    rest = rest.slice(73);
  }
  if (rest) parts.push(' ' + rest);
  return parts.join('\r\n');
}

interface BuildOptions {
  content: InviteContent;
  /** Ceremony name, or omitted for the wedding day itself. */
  eventName?: string;
  url: string;
}

/**
 * Builds an .ics file for one ceremony, or for the wedding as a whole.
 *
 * A ceremony is only offered when it carries a machine-readable `startsAt` —
 * the human `when` line ("Sat 12 Dec · 4:00 PM") is deliberately not parsed,
 * because guessing a date wrong puts a guest at the venue on the wrong day.
 */
export function buildIcs({ content, eventName, url }: BuildOptions): string | null {
  let start: Date;
  let title: string;
  let location: string;
  let description: string;
  let durationMins = 180;

  if (eventName) {
    const ev: EventItem | undefined = content.events.find((e) => e.name === eventName);
    if (!ev?.startsAt) return null;
    start = new Date(ev.startsAt);
    title = `${ev.name} — ${content.a} & ${content.b}`;
    location = `${ev.venue}, ${content.city}`;
    description = ev.desc || '';
    durationMins = ev.durationMins ?? 180;
  } else {
    start = new Date(content.iso);
    title = `${content.a} & ${content.b} — Wedding`;
    location = content.venueFull || `${content.venue}, ${content.city}`;
    description = content.tagline ?? 'We would love you to be there.';
  }

  if (Number.isNaN(start.getTime())) return null;

  const end = new Date(start.getTime() + durationMins * 60_000);
  const uid = `${eventName ?? 'wedding'}-${start.getTime()}@videogiri`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VideoGiri//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${esc(uid)}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(title)}`,
    `LOCATION:${esc(location)}`,
    `DESCRIPTION:${esc(`${description}\n\n${url}`)}`,
    `URL:${esc(url)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(title)} is tomorrow`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.map(fold).join('\r\n');
}
