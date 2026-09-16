'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icons';
import type { InviteContent } from '@/lib/types';
import { useT } from './LangContext';
import { VenueMap } from './VenueMap';
import { SaveTheDateCard } from './SaveTheDateCard';

interface GuestExtrasProps {
  content: InviteContent;
  /** Published invitation slug. */
  inviteSlug?: string;
  /** Template slug, when this is a preview. */
  previewSlug?: string;
  /** For a template that already sets the travel note in its own layout. */
  hideTravel?: boolean;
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
export function GuestExtras({ content, inviteSlug, previewSlug, hideTravel }: GuestExtrasProps) {
  const travel = hideTravel ? undefined : content.travelNote;
  const t = useT();
  const [weather, setWeather] = useState<Forecast | null>(null);

  const query = inviteSlug
    ? `invite=${encodeURIComponent(inviteSlug)}`
    : previewSlug
      ? `preview=${encodeURIComponent(previewSlug)}`
      : null;

  const dress = content.dressCode;
  const hasGuestInfo = Boolean(
    content.maps || dress?.women || dress?.men || content.stay || travel || content.gifts,
  );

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

  if (!query && !weather && !content.streamUrl && !hasGuestInfo) return null;

  return (
    <div className="gx">
      {query && <SaveTheDateCard content={content} query={query} />}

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

      {(dress?.women || dress?.men) && (
        <div className="gx__card">
          <span className="gx__icon"><Icon name="i-dress" /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Dress code')}</h3>
            {dress.women && (
              <p className="gx__text"><strong>{t('Women')}</strong> · {dress.women}</p>
            )}
            {dress.men && (
              <p className="gx__text"><strong>{t('Men')}</strong> · {dress.men}</p>
            )}
          </div>
        </div>
      )}

      {content.stay && (
        <div className="gx__card">
          <span className="gx__icon"><Icon name="i-bed" /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Where to stay')}</h3>
            <p className="gx__text gx__text--pre">{content.stay}</p>
          </div>
        </div>
      )}

      {travel && (
        <div className="gx__card">
          <span className="gx__icon"><Icon name="i-globe" /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Getting there')}</h3>
            <p className="gx__text gx__text--pre">{travel}</p>
          </div>
        </div>
      )}

      {content.gifts && (
        <div className="gx__card">
          <span className="gx__icon"><Icon name="i-star" /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Gifts')}</h3>
            <p className="gx__text gx__text--pre">{content.gifts}</p>
          </div>
        </div>
      )}

      {content.maps && (
        <div className="gx__card gx__card--wide">
          <span className="gx__icon"><Icon name="i-map" /></span>
          <div className="gx__body">
            <h3 className="gx__title">{t('Venue map')}</h3>
            <p className="gx__text">{content.venueFull || content.venue}</p>
            <VenueMap query={content.maps} label={content.venueFull || content.venue} />
          </div>
        </div>
      )}
    </div>
  );
}
