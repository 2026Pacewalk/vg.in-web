'use client';

import { useState } from 'react';
import { calendarLinks, type CalendarLinks } from '@/lib/calendarLinks';
import { OCCASION_COPY, occasionOf } from '@/lib/occasions';
import type { InviteContent } from '@/lib/types';
import { useT } from './LangContext';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * The date as written on the invitation, read straight from the ISO string.
 * Not through Intl or Date's local getters: those follow the guest's clock,
 * so a cousin abroad would see the wrong day, and the server and browser
 * could disagree and break hydration.
 */
function parts(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m;
  const weekday = DAYS[new Date(Date.UTC(+y, +mo - 1, +d)).getUTCDay()];
  const hour = h == null ? null : +h;
  return {
    day: String(+d),
    month: MONTHS[+mo - 1],
    year: y,
    weekday,
    time: hour == null ? null : `${hour % 12 || 12}:${mi} ${hour < 12 ? 'AM' : 'PM'}`,
  };
}

type Provider = keyof CalendarLinks;

/** Order matters: the services most guests in India use come first. */
const PROVIDERS: { key: Provider; name: string; note?: string }[] = [
  { key: 'google', name: 'Google' },
  { key: 'ics', name: 'Apple', note: 'iPhone · Mac' },
  { key: 'outlook', name: 'Outlook' },
  { key: 'office365', name: 'Office 365' },
  { key: 'yahoo', name: 'Yahoo' },
];

/** Small marks, drawn in currentColor so every template's palette applies. */
function ProviderMark({ provider }: { provider: Provider }) {
  switch (provider) {
    case 'google':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.6 12.2c0-.6-.1-1.2-.2-1.8H12v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5Z" fill="currentColor" />
          <path d="M12 21c2.4 0 4.5-.8 5.9-2.2L15 16.6c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H4v2.3A9 9 0 0 0 12 21Z" fill="currentColor" opacity=".75" />
          <path d="M7 13.8a5.4 5.4 0 0 1 0-3.5V8H4a9 9 0 0 0 0 8.1l3-2.3Z" fill="currentColor" opacity=".5" />
          <path d="M12 6.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 4 8l3 2.3c.7-2.1 2.7-3.7 5-3.7Z" fill="currentColor" opacity=".9" />
        </svg>
      );
    case 'ics':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.6a4.5 4.5 0 0 0-3.6-1.9c-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.8A4.8 4.8 0 0 0 4 9.6c-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.2.8 2.1-1.2 2.9-2.4c.9-1.3 1.3-2.6 1.3-2.7 0 0-2.3-.9-2.3-4.1ZM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4Z" fill="currentColor" />
        </svg>
      );
    case 'yahoo':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6.5h4l3 7.4 3-7.4h4l-5.2 11.7c-.6 1.4-1.4 2.3-3 2.3H7.2l.9-2.2 .3-.7L3 6.5Zm15-3h3.5l-3 7.3H15l3-7.3Z" fill="currentColor" />
        </svg>
      );
    default: // Outlook and Office 365 share the envelope-calendar mark
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 9h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="14.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
  }
}

interface Props {
  content: InviteContent;
  /** Query for /api/ics, e.g. "invite=priya-arjun". */
  query: string;
}

/**
 * Save the date: a tear-off calendar page for the chosen day, a choice of
 * which day to add (the main one or a single ceremony), and one button per
 * calendar service. Picking a ceremony turns the page to its date.
 */
export function SaveTheDateCard({ content, query }: Props) {
  const t = useT();
  const dayLabel = t(OCCASION_COPY[occasionOf(content)].dayLabel);

  const options = [
    { id: '', label: dayLabel, iso: content.iso, links: calendarLinks({ content, icsQuery: query }) },
    ...content.events
      .filter((e) => e.startsAt)
      .map((e) => ({
        id: e.name,
        label: e.name,
        iso: e.startsAt!,
        links: calendarLinks({ content, eventName: e.name, icsQuery: query }),
      })),
  ].filter((o) => o.links);

  const [selected, setSelected] = useState('');
  const current = options.find((o) => o.id === selected) ?? options[0];
  if (!current) return null;

  const date = parts(current.iso);
  const links = current.links!;

  return (
    <div className="gx__card gx__card--wide gx-std">
      {date && (
        <div className="gx-std__page" aria-hidden="true">
          <span className="gx-std__rings"><i /><i /></span>
          {/* Keyed on the date, so the page turns each time it changes. */}
          <div className="gx-std__sheet" key={current.iso}>
            <span className="gx-std__month">{t(date.month)} {date.year}</span>
            <span className="gx-std__day">{date.day}</span>
            <span className="gx-std__weekday">{t(date.weekday)}</span>
            {date.time && <span className="gx-std__time">{date.time}</span>}
          </div>
        </div>
      )}

      <div className="gx-std__body">
        <p className="gx-std__eyebrow">{t('Save the date')}</p>
        <h3 className="gx-std__title">
          {date ? `${t(date.weekday)}, ${date.day} ${t(date.month)} ${date.year}` : content.human}
        </h3>
        <p className="gx__text">{t('Add it to your calendar so it is not lost in the chat.')}</p>

        {options.length > 1 && (
          <div className="gx-std__choose" role="group" aria-label={t('What to add')}>
            {options.map((o) => (
              <button
                key={o.id || 'main'}
                type="button"
                className="gx-std__chip"
                aria-pressed={o.id === current.id}
                onClick={() => setSelected(o.id)}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}

        <ul className="gx-std__providers">
          {PROVIDERS.map(({ key, name, note }) => (
            <li key={key}>
              <a
                className="gx-std__provider"
                href={links[key]}
                aria-label={`${t('Add to')} ${name}: ${current.label}`}
                {...(key === 'ics' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
              >
                <span className="gx-std__mark"><ProviderMark provider={key} /></span>
                <span className="gx-std__name">
                  {name}
                  {note && <small>{note}</small>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
