'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { CATEGORY_LABELS } from '@/lib/templates';
import type { TemplateDef } from '@/lib/types';

const FILTERS = ['all', 'hindu', 'sikh', 'islamic', 'south', 'secular'];
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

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

    default: // Royal Lotus — symmetrical, ornate
      return (
        <div className="mini mini--ornate" style={style}>
          <Icon name="i-lotus" className="mini__lotus" style={{ color: accent }} />
          <p className="mini__script">{a} &amp; {b}</p>
          <p className="mini__eyebrow" style={{ color: accent }}>{stamp}</p>
        </div>
      );
  }
}

export function TemplateGallery({ templates, limit }: { templates: TemplateDef[]; limit?: number }) {
  const [active, setActive] = useState('all');

  const shown = useMemo(() => {
    const filtered =
      active === 'all' ? templates : templates.filter((t) => t.categories.includes(active));
    return limit ? filtered.slice(0, limit) : filtered;
  }, [templates, active, limit]);

  return (
    <>
      <div className="filters">
        {FILTERS.map((cat) => (
          <button key={cat} className="filter" aria-pressed={active === cat} onClick={() => setActive(cat)}>
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="tpl-grid" data-stagger="60">
        {shown.map((t) => (
          <article className="tpl-card" key={t.slug} data-reveal>
            <div className="tpl-card__preview">
              <span className="tpl-card__badge">{t.style}</span>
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
                {t.signature}
              </p>
              <div className="tpl-card__actions">
                <Link className="btn btn--sm" href={`/preview/${t.slug}`}>View Demo</Link>
                <Link className="btn btn--ghost btn--sm" href={`/signup?template=${t.slug}`}>Use This</Link>
              </div>
            </div>
          </article>
        ))}

        {shown.length === 0 && (
          <p className="tpl-empty">No templates in this category yet — more are being designed.</p>
        )}
      </div>
    </>
  );
}
