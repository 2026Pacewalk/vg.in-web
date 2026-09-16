'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { CATEGORY_LABELS } from '@/lib/templates';
import { OCCASIONS, OCCASION_COPY, displayNames, templateOccasion } from '@/lib/occasions';
import type { Occasion, TemplateDef } from '@/lib/types';
import '@/styles/gallery.css';

const FILTERS = ['all', 'hindu', 'sikh', 'islamic', 'south', 'secular'];
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const SORTS = {
  featured: 'Featured',
  newest: 'Newest first',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
} as const;
type Sort = keyof typeof SORTS;

/** The artwork tier. Matches the Royal plan price. */
const PREMIUM_FROM = 2499;

/** A badge only where the catalogue can back the claim. */
function badgeFor(t: TemplateDef): { kind: string; label: string } | null {
  if (t.badge === 'new') return { kind: 'new', label: 'New' };
  if (t.badge === 'limited') return { kind: 'limited', label: 'Limited edition' };
  if (t.badge === 'bestseller') return { kind: 'bestseller', label: 'Bestseller' };
  if (t.priceInr >= PREMIUM_FROM) return { kind: 'premium', label: 'Premium' };
  return null;
}

/**
 * Each card renders a miniature in its template's own idiom, so the gallery
 * shows eight different designs rather than eight colours of one.
 */
function Mini({ t }: { t: TemplateDef }) {
  const { bg, ink, accent, layout } = t.card;
  const { a, b, stamp } = t.demo;
  const style = { background: bg, color: ink } as React.CSSProperties;

  switch (layout) {
    case 'stage': // Crimson Royale — curtains and a marquee
      return (
        <div className="mini mini--stage" style={style}>
          <span className="mini__curtain mini__curtain--l" />
          <span className="mini__curtain mini__curtain--r" />
          <div className="mini__body">
            <span className="mini__rule" style={{ background: accent }} />
            <p className="mini__caps" style={{ color: accent }}>{a} &amp; {b}</p>
            <span className="mini__rule" style={{ background: accent }} />
          </div>
        </div>
      );

    case 'airy': // Whispering Leaves — light, off-centre, generous margin
      return (
        <div className="mini mini--airy" style={style}>
          <div className="mini__left">
            <p className="mini__eyebrow" style={{ color: accent }}>You are invited</p>
            <p className="mini__serif">{a}<em>and</em>{b}</p>
            <span className="mini__hair" style={{ background: accent }} />
          </div>
          <Icon name="i-leaf" className="mini__leaf" style={{ color: accent }} />
        </div>
      );

    case 'magazine': // Grand Celebration — numbered, dense
      return (
        <div className="mini mini--mag" style={style}>
          <p className="mini__no" style={{ color: accent }}>01 — 05</p>
          <p className="mini__serif mini__serif--tight">{a} &amp; {b}</p>
          <div className="mini__tabs">
            {['Day 1', 'Day 2', 'Day 3'].map((d) => (
              <span key={d} style={{ borderColor: accent, color: accent }}>{d}</span>
            ))}
          </div>
        </div>
      );

    case 'arch': // Emerald Nikah — mehrab arch
      return (
        <div className="mini mini--arch" style={style}>
          <div className="mini__mehrab" style={{ borderColor: accent }}>
            <Icon name="i-moon" style={{ color: accent }} />
            <p className="mini__serif mini__serif--sm">{a} &amp; {b}</p>
          </div>
        </div>
      );

    case 'calm': // Anand Karaj — ivory with a phulkari band
      return (
        <div className="mini mini--calm" style={style}>
          <span className="mini__phulkari" style={{ color: accent }} />
          <p className="mini__serif mini__serif--sm">{a} &amp; {b}</p>
          <p className="mini__eyebrow" style={{ color: accent }}>{stamp}</p>
          <span className="mini__phulkari" style={{ color: accent }} />
        </div>
      );

    case 'temple': // Temple Bells — gopuram steps
      return (
        <div className="mini mini--temple" style={style}>
          <span className="mini__gopuram" style={{ borderColor: accent }} />
          <p className="mini__serif mini__serif--sm">{a} &amp; {b}</p>
          <p className="mini__eyebrow" style={{ color: accent }}>Muhurtham</p>
          <span className="mini__kolam" style={{ color: accent }} />
        </div>
      );

    case 'swiss': // Peacock Blue — hairline, huge type, hard left
      return (
        <div className="mini mini--swiss" style={style}>
          <span className="mini__hair mini__hair--top" style={{ background: accent }} />
          <p className="mini__huge">{a}<br />{b}</p>
          <p className="mini__mono" style={{ color: accent }}>{stamp}</p>
        </div>
      );

    case 'peacock': // Peacock Blue — a fanned tail behind script names
      return (
        <div className="mini mini--peacock" style={style}>
          <span className="mini__tail" />
          <span className="mini__eye" style={{ borderColor: accent }} />
          <p className="mini__script mini__script--sm" style={{ color: accent }}>{a} &amp; {b}</p>
          <p className="mini__eyebrow" style={{ color: accent }}>{stamp}</p>
        </div>
      );

    case 'lavender': // Shahi Lavender — palace doors, script names, a heart
      return (
        <div className="mini mini--lavender" style={style}>
          <span className="mini__doors" style={{ borderColor: accent, color: accent }} />
          <p className="mini__script mini__script--sm">{a} &amp; {b}</p>
          <p className="mini__eyebrow" style={{ color: accent }}>♥ {stamp} ♥</p>
        </div>
      );

    case 'darbar': // Prem Darbar — an envelope flap and a wax seal above script names
      return (
        <div className="mini mini--darbar" style={style}>
          <span className="mini__flap" />
          <span className="mini__seal" style={{ background: accent }} />
          <p className="mini__script mini__script--sm">{a} &amp; {b}</p>
          <p className="mini__eyebrow" style={{ color: accent }}>{stamp}</p>
        </div>
      );

    default: // Royal Lotus — symmetrical, ornate
      return (
        <div className="mini mini--ornate" style={style}>
          <Icon name="i-lotus" className="mini__lotus" style={{ color: accent }} />
          <p className="mini__script">{displayNames(t.demo)}</p>
          <p className="mini__eyebrow" style={{ color: accent }}>{stamp}</p>
        </div>
      );
  }
}

export function TemplateGallery({
  templates,
  limit,
  initialOccasion = 'all',
}: {
  templates: TemplateDef[];
  limit?: number;
  initialOccasion?: Occasion | 'all';
}) {
  const [occasion, setOccasion] = useState<Occasion | 'all'>(initialOccasion);
  const [active, setActive] = useState('all');
  const [sort, setSort] = useState<Sort>('featured');

  const counts = useMemo(() => {
    const m = new Map<Occasion, number>();
    for (const t of templates) {
      const o = templateOccasion(t);
      m.set(o, (m.get(o) ?? 0) + 1);
    }
    return m;
  }, [templates]);

  const shown = useMemo(() => {
    // The catalogue is kept in the order designs were added, so its index
    // doubles as "newest".
    let list = templates.map((t, i) => ({ t, i }));
    if (occasion !== 'all') list = list.filter(({ t }) => templateOccasion(t) === occasion);
    if (active !== 'all') list = list.filter(({ t }) => t.categories.includes(active));
    if (sort === 'newest') list = [...list].sort((x, y) => y.i - x.i);
    if (sort === 'price-asc') list = [...list].sort((x, y) => x.t.priceInr - y.t.priceInr || x.i - y.i);
    if (sort === 'price-desc') list = [...list].sort((x, y) => y.t.priceInr - x.t.priceInr || x.i - y.i);
    const out = list.map(({ t }) => t);
    return limit ? out.slice(0, limit) : out;
  }, [templates, occasion, active, sort, limit]);

  function chooseOccasion(next: Occasion | 'all') {
    setOccasion(next);
    setActive('all');
    // Kept in the address so the choice can be shared and survives a refresh.
    // Not on the home page's short teaser, which has no address of its own.
    if (!limit) {
      const url = next === 'all' ? window.location.pathname : `${window.location.pathname}?occasion=${next}`;
      window.history.replaceState(null, '', url);
    }
  }

  // Religion and culture only describe weddings.
  const showStyles = occasion === 'all' || occasion === 'wedding';

  return (
    <>
      <div className="gallery-bar">
        <label className="gallery-bar__field">
          <span className="gallery-bar__label">Invitation type</span>
          <select
            className="gallery-bar__select"
            value={occasion}
            onChange={(e) => chooseOccasion(e.target.value as Occasion | 'all')}
          >
            <option value="all">All occasions</option>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>
                {OCCASION_COPY[o].label}{counts.get(o) ? '' : ' — coming soon'}
              </option>
            ))}
          </select>
        </label>
        {!limit && (
          <label className="gallery-bar__field gallery-bar__field--sort">
            <span className="gallery-bar__label">Sort</span>
            <select className="gallery-bar__select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              {(Object.keys(SORTS) as Sort[]).map((s) => (
                <option key={s} value={s}>{SORTS[s]}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {showStyles && (
        <div className="filters">
          {FILTERS.map((cat) => (
            <button key={cat} className="filter" aria-pressed={active === cat} onClick={() => setActive(cat)}>
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      )}

      {/* No scroll-reveal on the cards: the reveal observer only sees elements
          present when the page loads, so a card brought in by a filter would
          have stayed invisible. They fade up on their own instead. */}
      <div className="tpl-grid">
        {shown.map((t, i) => {
          const badge = badgeFor(t);
          return (
            <article className="tpl-card" key={t.slug} style={{ '--i': i } as React.CSSProperties}>
              <div className="tpl-card__preview">
                <span className={`tpl-card__badge${badge ? ` tpl-card__badge--${badge.kind}` : ''}`}>
                  {badge ? badge.label : t.style}
                </span>
                <Mini t={t} />
              </div>

              <div className="tpl-card__body">
                <div className="tpl-card__row">
                  <h3 className="tpl-card__name">{t.name}</h3>
                  <span className="tpl-card__price">
                    {t.wasInr && <s>{inr(t.wasInr)}</s>}
                    {inr(t.priceInr)}
                  </span>
                </div>
                <p className="tpl-card__desc">{t.blurb}</p>
                <p className="tpl-card__meta">
                  <Icon name={t.metaIcon} width={13} height={13} />
                  {occasion === 'all' && templateOccasion(t) !== 'wedding'
                    ? `${OCCASION_COPY[templateOccasion(t)].short} · ${t.signature}`
                    : t.signature}
                </p>
                <div className="tpl-card__actions">
                  <Link className="btn btn--sm" href={`/preview/${t.slug}`}>View Demo</Link>
                  <Link className="btn btn--ghost btn--sm" href={`/signup?template=${t.slug}`}>Use This</Link>
                </div>
              </div>
            </article>
          );
        })}

        {shown.length === 0 && (
          <div className="tpl-empty">
            <p>
              {occasion !== 'all' && !counts.get(occasion)
                ? `${OCCASION_COPY[occasion].short} designs are being finished right now.`
                : 'No templates in this category yet — more are being designed.'}
            </p>
            <Link
              className="btn btn--ghost btn--sm"
              href={occasion !== 'all' ? `/contact?occasion=${occasion}` : '/contact'}
            >
              Tell us what you have in mind
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
