import { OCCASION_COPY, occasionOf } from '@/lib/occasions';
import type { InviteContent } from '@/lib/types';

/**
 * "Add to calendar" links for the services guests actually use.
 *
 * Google, Outlook and Yahoo all accept a prefilled event in the URL, so no
 * file download is needed — which matters on phones, where an .ics opens a
 * confusing sheet. Apple Calendar has no such URL, so it keeps the .ics.
 *
 * Every time is sent in UTC, because each service reads a bare local time in
 * the *guest's* timezone — a cousin in Toronto would arrive ten hours late.
 */

export interface CalendarLinks {
  google: string;
  outlook: string;
  office365: string;
  yahoo: string;
  /** Apple Calendar and anything else: the existing .ics endpoint. */
  ics: string;
}

interface Options {
  content: InviteContent;
  /** Ceremony name, or omitted for the wedding day itself. */
  eventName?: string;
  /** Query for /api/ics, e.g. "invite=priya-arjun". */
  icsQuery: string;
  /** Short occasion word appended to the names. Defaults to the invitation's own. */
  occasion?: string;
  /** Link back to the invitation, added to the event notes. */
  url?: string;
}

/** 20261214T130000Z — Google and Yahoo. */
const basic = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** 2026-12-14T13:00:00Z — Outlook's deeplinks. */
const extended = (d: Date) => d.toISOString().replace(/\.\d{3}/, '');

const qs = (params: Record<string, string>) =>
  Object.entries(params)
    .filter(([, v]) => v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');

/**
 * Builds the links for one ceremony (when it carries `startsAt`) or for the
 * wedding day. Returns null when there is no usable date — a guessed time is
 * worse than no button.
 */
export function calendarLinks({
  content,
  eventName,
  icsQuery,
  occasion = OCCASION_COPY[occasionOf(content)].short,
  url,
}: Options): CalendarLinks | null {
  const ev = eventName ? content.events.find((e) => e.name === eventName) : undefined;
  if (eventName && !ev?.startsAt) return null;

  const start = new Date(ev?.startsAt ?? content.iso);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + (ev?.durationMins ?? 180) * 60_000);

  // A birthday or housewarming may have only one name.
  const names = content.b ? `${content.a} & ${content.b}` : content.a;
  const title = `${names} — ${ev ? ev.name : occasion}`;
  const location = content.venueFull || `${content.venue}, ${content.city}`;
  const details = [ev?.desc || content.tagline, url].filter(Boolean).join('\n\n');

  const outlookParams = qs({
    path: '/calendar/action/compose',
    rru: 'addevent',
    startdt: extended(start),
    enddt: extended(end),
    subject: title,
    body: details,
    location,
  });

  return {
    google:
      'https://calendar.google.com/calendar/render?' +
      qs({
        action: 'TEMPLATE',
        text: title,
        dates: `${basic(start)}/${basic(end)}`,
        details,
        location,
      }),
    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${outlookParams}`,
    office365: `https://outlook.office.com/calendar/0/deeplink/compose?${outlookParams}`,
    yahoo:
      'https://calendar.yahoo.com/?' +
      qs({ v: '60', title, st: basic(start), et: basic(end), desc: details, in_loc: location }),
    ics: `/api/ics?${icsQuery}${eventName ? `&event=${encodeURIComponent(eventName)}` : ''}`,
  };
}
