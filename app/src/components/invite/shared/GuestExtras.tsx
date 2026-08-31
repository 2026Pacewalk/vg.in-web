'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icons';
import type { InviteContent } from '@/lib/types';
import { useT } from './LangContext';

interface GuestExtrasProps {
  content: InviteContent;
  /** Published invitation slug. */
  inviteSlug?: string;
  /** Template slug, when this is a preview. */
  previewSlug?: string;
}

interface Forecast {
  available: boolean;
  max?: number;
  min?: number;
  label?: string;
  icon?: string;
}

/**
 * The practical strip a guest actually uses: put it in my calendar, tell me
 * what to wear, and let me watch if I cannot travel.
 *
 * Styled with currentColor and borders derived from it, so it inherits every
 * template's palette without needing eight stylesheets.
 */
export function GuestExtras({ content, inviteSlug, previewSlug }: GuestExtrasProps) {
  const t = useT();
  const [weather, setWeather] = useState<Forecast | null>(null);

  const query = inviteSlug
    ? `invite=${encodeURIComponent(inviteSlug)}`
    : previewSlug
      ? `preview=${encodeURIComponent(previewSlug)}`
      : null;

  // Ceremonies that carry a real start time can be added individually.
  const datedEvents = content.events.filter((e) => e.startsAt);

  useEffect(() => {
    if (content.lat == null || content.lon == null) return;
    const url =
      `/api/weather?lat=${content.lat}&lon=${content.lon}` +
      `&date=${encodeURIComponent(content.iso)}`;

    let cancelled = false;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (!cancelled && j) setWeather(j); })
      .catch(() => { /* a missing forecast is not worth surfacing */ });

    return () => { cancelled = true; };
  }, [content.lat, content.lon, content.iso]);

  if (!query && !weather && !content.streamUrl) return null;

  return (
    <div className="gx">
      {query && (
        <div className="gx__card">
          <span className="gx__icon"><Icon name="i-calendar" /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Save the date')}</h3>
            <p className="gx__text">{t('Add it to your calendar so it is not lost in the chat.')}</p>
            <div className="gx__actions">
              <a className="gx__btn" href={`/api/ics?${query}`}>
                {t('The wedding day')}
              </a>
              {datedEvents.map((ev) => (
                <a
                  key={ev.name}
                  className="gx__btn gx__btn--quiet"
                  href={`/api/ics?${query}&event=${encodeURIComponent(ev.name)}`}
                >
                  {ev.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {weather?.available && (
        <div className="gx__card">
          <span className="gx__icon"><Icon name={weather.icon ?? 'i-sun'} /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Weather on the day')}</h3>
            <p className="gx__text">
              {weather.label} · {Math.round(weather.max ?? 0)}° / {Math.round(weather.min ?? 0)}°
              {' — '}dress accordingly.
            </p>
          </div>
        </div>
      )}

      {content.streamUrl && (
        <div className="gx__card">
          <span className="gx__icon"><Icon name="i-eye" /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Cannot travel?')}</h3>
            <p className="gx__text">{t('We are streaming the ceremony for everyone far away.')}</p>
            <div className="gx__actions">
              <a className="gx__btn" href={content.streamUrl} target="_blank" rel="noopener noreferrer">
                {t('Watch live')}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
