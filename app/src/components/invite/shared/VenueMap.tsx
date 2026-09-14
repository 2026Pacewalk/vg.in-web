'use client';

import { mapsUrl } from './mapsUrl';
import { useT } from './LangContext';

/**
 * A small embedded map of the venue. The keyless `output=embed` URL needs no
 * API key, and `loading="lazy"` keeps Google's scripts off the network until
 * a guest scrolls near it — the invitation's opening stays fast.
 */
export function VenueMap({ query, label }: { query: string; label?: string }) {
  const t = useT();
  const place = label || query;

  return (
    <>
      <div className="gx__map">
        <iframe
          src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
          title={`${t('Map of the venue')}: ${place}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <div className="gx__actions">
        <a className="gx__btn" href={mapsUrl(query)} target="_blank" rel="noopener noreferrer">
          {t('Open in Google Maps')}
        </a>
      </div>
    </>
  );
}
