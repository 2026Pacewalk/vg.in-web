'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Cinzel, Cormorant_Garamond, Parisienne } from 'next/font/google';
import { Icon } from '@/components/Icons';
import { useGate } from '../shared/useGate';
import { useCountdown } from '../shared/useCountdown';
import { useReveal } from '../shared/useReveal';
import { mapsUrl } from '../shared/mapsUrl';
import { RsvpForm } from '../shared/RsvpForm';
import { Chrome } from '../shared/Chrome';
import { GuestExtras } from '../shared/GuestExtras';
import { WishesWall } from '../shared/WishesWall';
import { ScratchReveal } from '../shared/ScratchReveal';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import { shareLine } from '@/lib/occasions';
import '@/styles/templates/peacock-blue.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const caps = Cinzel({ weight: ['400', '500', '600'], subsets: ['latin'], variable: '--font-caps-pb' });
const serif = Cormorant_Garamond({
  weight: ['400', '500', '600'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-serif-pb',
});
const script = Parisienne({ weight: '400', subsets: ['latin'], variable: '--font-script-pb' });

/* ==========================================================================
   Artwork. Everything is drawn here as SVG, so it is sharp at any size, weighs
   almost nothing, and is ours outright.
   ========================================================================== */

/** One barb line either side of the shaft, thinning towards the tip. */
const BARBS = Array.from({ length: 19 }, (_, k) => {
  const y = 44 + k * 10;
  const w = 26 * Math.sin((Math.PI * (k + 1)) / 21) + 3;
  return { y, w };
});

/** Shared gradients and the feather itself, defined once and reused by <use>. */
function Defs() {
  return (
    <svg className="pb-defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="pb-vane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3cc2b4" />
          <stop offset="0.45" stopColor="#14805f" />
          <stop offset="1" stopColor="#0a4a58" stopOpacity="0.15" />
        </linearGradient>
        <radialGradient id="pb-eye" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0.55" stopColor="#8cc152" />
          <stop offset="0.8" stopColor="#e6c374" />
          <stop offset="1" stopColor="#b88a3e" />
        </radialGradient>
        <linearGradient id="pb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e2b0" />
          <stop offset="0.5" stopColor="#d6a954" />
          <stop offset="1" stopColor="#9c7431" />
        </linearGradient>

        <symbol id="pb-feather" viewBox="0 0 80 250">
          <path d="M40 18C10 38 4 92 14 146c7 38 19 70 26 100 7-30 19-62 26-100C76 92 70 38 40 18Z" fill="url(#pb-vane)" />
          <g stroke="#f3dcaa" strokeWidth="0.7" opacity="0.32">
            {BARBS.map(({ y, w }) => (
              <g key={y}>
                <path d={`M40 ${y + 7}Q${40 - w * 0.5} ${y + 3} ${40 - w} ${y - 4}`} fill="none" />
                <path d={`M40 ${y + 7}Q${40 + w * 0.5} ${y + 3} ${40 + w} ${y - 4}`} fill="none" />
              </g>
            ))}
          </g>
          <path d="M40 248C40 190 41 120 40 26" stroke="#f3dcaa" strokeWidth="1.5" fill="none" opacity="0.9" />
          <ellipse cx="40" cy="64" rx="19" ry="25" fill="url(#pb-eye)" />
          <ellipse cx="40" cy="65" rx="13.5" ry="18.5" fill="#1aa3a8" />
          <ellipse cx="40" cy="67" rx="9" ry="12.5" fill="#0d3f78" />
          <ellipse cx="40" cy="68" rx="5" ry="7" fill="#03142a" />
          <ellipse cx="36.5" cy="60" rx="2" ry="3.2" fill="#fff" opacity="0.55" />
        </symbol>
      </defs>
    </svg>
  );
}

function Feather({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 80 250" aria-hidden="true">
      <use href="#pb-feather" />
    </svg>
  );
}

/** A peacock's tail, fanned out behind the names. */
const FAN = [-72, -58, -44, -30, -15, 0, 15, 30, 44, 58, 72];
function Fan({ className }: { className?: string }) {
  return (
    <svg className={`pb-fan ${className ?? ''}`} viewBox="0 0 640 360" aria-hidden="true">
      {FAN.map((a, i) => (
        <g key={a} transform={`translate(320 350) rotate(${a})`}>
          <g className="pb-fan__f" style={{ '--i': Math.abs(a) / 14.5 } as CSSProperties}>
            <use href="#pb-feather" x="-48" y="-300" width="96" height="300" />
          </g>
        </g>
      ))}
      <circle cx="320" cy="350" r="22" fill="url(#pb-gold)" opacity="0.9" />
    </svg>
  );
}

/** Marigold-and-mango-leaf toran strung across the top of a section. */
function Toran({ className }: { className?: string }) {
  return (
    <svg className={`pb-toran ${className ?? ''}`} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id="pb-toran-p" width="52" height="96" patternUnits="userSpaceOnUse" y="12">
          <path d="M0 10Q26 22 52 10" stroke="#d9b36a" strokeWidth="1.4" fill="none" />
          <path d="M26 20c-7 10-8 24-0 38 8-14 7-28 0-38Z" fill="#2f7d4a" />
          <path d="M26 22v34" stroke="#1d5a34" strokeWidth="0.8" />
          <circle cx="26" cy="18" r="8" fill="#ef8a17" />
          <circle cx="26" cy="18" r="5" fill="#f7b733" />
          <circle cx="26" cy="18" r="2" fill="#fbe29a" />
          <circle cx="26" cy="66" r="3" fill="url(#pb-gold)" />
          <path d="M23.5 69h5l-1 7h-3Z" fill="#b88a3e" />
        </pattern>
      </defs>
      <rect width="100%" height="108" fill="url(#pb-toran-p)" />
    </svg>
  );
}

/** A slow-turning gold mandala. */
function Mandala({ className }: { className?: string }) {
  return (
    <svg className={`pb-mandala ${className ?? ''}`} viewBox="0 0 200 200" aria-hidden="true">
      <g fill="none" stroke="url(#pb-gold)" strokeWidth="0.9">
        <circle cx="100" cy="100" r="96" />
        <circle cx="100" cy="100" r="88" strokeDasharray="2 4" />
        {Array.from({ length: 24 }, (_, i) => (
          <ellipse key={`o${i}`} cx="100" cy="30" rx="9" ry="24" transform={`rotate(${i * 15} 100 100)`} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <path key={`m${i}`} d="M100 52c-10 14-10 30 0 44 10-14 10-30 0-44Z" transform={`rotate(${i * 30} 100 100)`} />
        ))}
        <circle cx="100" cy="100" r="46" />
        <circle cx="100" cy="100" r="40" strokeDasharray="1 3" />
      </g>
    </svg>
  );
}

/** Gold hairlines with a feather's eye at the centre. */
function Divider() {
  return (
    <svg className="pb-divider" viewBox="0 0 240 28" aria-hidden="true" data-reveal="draw">
      <path className="pb-divider__line" d="M4 14h92M144 14h92" stroke="url(#pb-gold)" strokeWidth="1" />
      <g className="pb-divider__eye">
        <path d="M104 14c6-10 26-10 32 0-6 10-26 10-32 0Z" fill="none" stroke="#d9b36a" strokeWidth="1" />
        <ellipse cx="120" cy="14" rx="7" ry="8" fill="#1aa3a8" />
        <ellipse cx="120" cy="14.5" rx="4" ry="5" fill="#0d3f78" />
        <circle cx="96" cy="14" r="1.8" fill="#d9b36a" />
        <circle cx="144" cy="14" r="1.8" fill="#d9b36a" />
      </g>
    </svg>
  );
}

/** A small oil lamp, its flame flickering. */
function Diya() {
  return (
    <svg className="pb-diya" viewBox="0 0 40 40" aria-hidden="true">
      <path className="pb-diya__flame" d="M20 4c4 6 5 10 0 16-5-6-4-10 0-16Z" fill="#ffb13b" />
      <path d="M20 9c2 4 2 6 0 9-2-3-2-5 0-9Z" fill="#fff1b8" />
      <path d="M4 22h32c-2 9-9 14-16 14S6 31 4 22Z" fill="url(#pb-gold)" />
      <path d="M8 22c3 3 21 3 24 0" stroke="#7a5424" strokeWidth="1" fill="none" />
    </svg>
  );
}

function Heading({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <header className="pb-heading" data-stagger="120">
      {kicker && <p className="pb-kicker" data-reveal>{kicker}</p>}
      <h2 className="pb-title" data-reveal>{title}</h2>
      <Divider />
    </header>
  );
}

const UNITS = [['d', 'Days'], ['h', 'Hours'], ['m', 'Minutes'], ['s', 'Seconds']] as const;

export function PeacockBlue({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  const cd = useCountdown(content.iso);
  useReveal(open);

  const shareText = encodeURIComponent(shareLine(content, shareUrl));
  const initials = `${content.a.charAt(0)}${content.b.charAt(0)}`;

  return (
    <div className={`tpl pb ${caps.variable} ${serif.variable} ${script.variable}`} data-open={open}>
      <Defs />

      {/* ---------------- Gate: peacock doors ---------------- */}
      <div className="pb-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="pb-door pb-door--l">
          <span className="pb-door__panel" />
          <Feather className="pb-door__feather" />
        </div>
        <div className="pb-door pb-door--r">
          <span className="pb-door__panel" />
          <Feather className="pb-door__feather" />
        </div>

        <div className="pb-gate__centre">
          <p className="pb-kicker pb-gate__kicker">{t('Together with their families')}</p>
          <div className="pb-seal">
            <Mandala className="pb-seal__mandala" />
            <span className="pb-seal__mono">
              {initials.charAt(0)}<i>&amp;</i>{initials.charAt(1)}
            </span>
          </div>
          <p className="pb-gate__names">{content.a} <span>&amp;</span> {content.b}</p>
          <button type="button" className="pb-btn pb-gate__open" onClick={openGate}>
            {t('Open the invitation')}
          </button>
        </div>
        <Ambient kind="spark" count={14} className="amb--in-gate" />
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}
        {open && <Ambient kind="spark" count={16} />}

        {/* Hero — the peacock's tail behind the names */}
        <section className="pb-hero">
          <Toran className="pb-hero__toran" />
          <span className="pb-hero__glow" aria-hidden="true" />
          <Mandala className="pb-hero__mandala" />
          <Fan className="pb-hero__fan" />
          <Feather className="pb-hero__corner pb-hero__corner--l" />
          <Feather className="pb-hero__corner pb-hero__corner--r" />

          <div className="pb-hero__inner" data-stagger="150">
            <p className="pb-kicker" data-reveal>{t('Together with their families')}</p>
            <p className="pb-hero__invite" data-reveal>
              {content.invite ?? 'request the pleasure of your company at the wedding of'}
            </p>
            <h1 className="pb-hero__names" data-reveal>
              <span>{content.a}</span>
              <span className="pb-hero__amp">&amp;</span>
              <span>{content.b}</span>
            </h1>
            <Divider />

            <div className="pb-hero__date" data-reveal>
              <ScratchReveal block="pb-scratch" label={t('Scratch to reveal')} foil={['#c9a15a', '#f6e2b0', '#8a6a24']}>
                <span className="pb-hero__date-v">{content.human}</span>
              </ScratchReveal>
            </div>

            <ul className="pb-hero__facts" data-reveal>
              <li><Icon name="i-map" /><span>{content.venue}</span></li>
              <li><Icon name="i-globe" /><span>{content.city}</span></li>
            </ul>

            <nav className="pb-hero__nav" data-reveal aria-label={t('Sections')}>
              <a className="pb-btn" href="#rsvp">{t('RSVP')}</a>
              <a className="pb-btn pb-btn--ghost" href="#schedule">{t('Schedule')}</a>
              <a className="pb-btn pb-btn--ghost" href={mapsUrl(content.maps)} target="_blank" rel="noopener noreferrer">{t('Map')}</a>
            </nav>
          </div>
        </section>

        {/* Countdown — four arches */}
        {show('countdown') && (
          <section className="pb-section pb-count-sec">
            <Heading kicker={t('Until then')} title={t('Counting the days')} />
            {cd.done ? (
              <p className="pb-count__done" data-reveal>{t('The celebrations have begun')}</p>
            ) : (
              <ol className="pb-count" data-stagger="110">
                {UNITS.map(([k, label]) => (
                  <li className="pb-arch" key={k} data-reveal="scale">
                    <span className="pb-arch__n" key={cd[k]}>{cd[k]}</span>
                    <span className="pb-arch__l">{t(label)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {/* Schedule — a gold thread lit by diyas */}
        <section className="pb-section" id="schedule">
          <Heading kicker={t('The celebrations')} title={t('Schedule')} />
          <ol className="pb-timeline">
            {content.events.map((ev, i) => (
              <li className="pb-event" key={ev.name} data-reveal={i % 2 ? 'right' : 'left'}>
                <span className="pb-event__node"><Diya /></span>
                <article className="pb-event__card">
                  <span className="pb-event__icon"><Icon name={ev.icon} /></span>
                  <p className="pb-event__when">{ev.when}</p>
                  <h3 className="pb-event__name">{ev.name}</h3>
                  {ev.desc && <p className="pb-event__desc">{ev.desc}</p>}
                  <p className="pb-event__venue">
                    <Icon name="i-map" />
                    <a href={mapsUrl(`${ev.venue} ${content.maps}`)} target="_blank" rel="noopener noreferrer">{ev.venue}</a>
                  </p>
                </article>
              </li>
            ))}
          </ol>
        </section>

        {/* Story — on ivory, framed by feathers */}
        {show('story') && (
          <section className="pb-section pb-ivory">
            <Feather className="pb-ivory__feather pb-ivory__feather--l" />
            <Feather className="pb-ivory__feather pb-ivory__feather--r" />
            <Heading kicker={t('How it began')} title={t('Our Story')} />
            <div className="pb-story" data-stagger="120">
              {content.story.split(/\n\s*\n/).filter(Boolean).map((p) => (
                <p key={p} data-reveal>{p}</p>
              ))}
            </div>
            <p className="pb-story__tag" data-reveal>{content.hashtag}</p>
          </section>
        )}

        {/* Gallery — jharokha arches */}
        {show('gallery') && (
          <section className="pb-section">
            <Heading kicker={t('Moments')} title={t('Photographs')} />
            <div className="pb-gallery" data-stagger="100">
              {content.gallery.map((caption, i) => (
                <figure className="pb-frame" key={caption} data-reveal="rise">
                  <div className="pb-frame__arch">
                    {content.photos?.[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="pb-frame__ph"><Feather className="pb-frame__feather" /></span>
                    )}
                  </div>
                  <figcaption className="pb-frame__cap">{caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Details — medallions */}
        {show('essentials') && (
          <section className="pb-section pb-details">
            <Heading kicker={t('Good to know')} title={t('Details')} />
            <div className="pb-medals" data-stagger="110">
              {content.essentials.map((note) => (
                <article className="pb-medal" key={note.title} data-reveal="scale">
                  <span className="pb-medal__ring"><Icon name={note.icon} /></span>
                  <h3 className="pb-medal__title">{note.title}</h3>
                  <p className="pb-medal__text">{note.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="pb-section pb-extras">
          <div data-reveal>
            <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            {show('wishes') && <WishesWall wishes={wishes} />}
          </div>
        </section>

        {/* RSVP — an ivory card */}
        <section className="pb-section" id="rsvp">
          <Heading kicker={t('Kindly reply')} title={t('RSVP')} />
          <div className="pb-card" data-reveal="rise">
            <Feather className="pb-card__feather" />
            <RsvpForm
              block="pb-rsvp"
              invitationId={invitationId}
              groupId={groupId}
              events={content.events}
              deadline={content.deadline}
              submitLabel={t('Send RSVP')}
            />
          </div>
        </section>

        <footer className="pb-footer">
          <Fan className="pb-footer__fan" />
          <div className="pb-footer__inner" data-stagger="140">
            <p className="pb-footer__msg" data-reveal>{content.closing ?? t('With love and gratitude,')}</p>
            <p className="pb-footer__names" data-reveal>{content.a} <span>&amp;</span> {content.b}</p>
            <Divider />
            <p className="pb-footer__stamp" data-reveal>{content.stamp} · {content.city}</p>
            <p className="pb-footer__by" data-reveal>Peacock Blue — an invitation by <Link href="/">VideoGiri</Link>.</p>
          </div>
        </footer>
      </main>

      <Chrome
        musicUrl={content.musicUrl}
        className="pb-chrome"
        open={open}
        backHref={backHref}
        backLabel={backLabel}
        shareText={shareText}
        musicOn={musicOn}
        toggleMusic={toggleMusic}
        audioRef={audioRef}
      />
    </div>
  );
}
