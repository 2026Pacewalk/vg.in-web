'use client';
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { Fragment } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Pinyon_Script, Cormorant_Garamond } from 'next/font/google';
import { Icon } from '@/components/Icons';
import { useGate } from '../shared/useGate';
import { useReveal } from '../shared/useReveal';
import { useCountdown } from '../shared/useCountdown';
import { RsvpForm } from '../shared/RsvpForm';
import { Chrome } from '../shared/Chrome';
import { GuestExtras } from '../shared/GuestExtras';
import { WishesWall } from '../shared/WishesWall';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/prem-darbar.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const script = Pinyon_Script({ weight: '400', subsets: ['latin'], variable: '--font-script-pd' });
const serif = Cormorant_Garamond({
  weight: ['400', '500', '600', '700'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-serif-pd',
});

/** Artwork for this design lives in one folder. */
const P = '/photos/prem-darbar';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

const UNITS = [['d', 'Days'], ['h', 'Hours'], ['m', 'Minutes'], ['s', 'Seconds']] as const;

/** The design's own gold line drawings, used where a detail card's icon has one. */
const ICON_ART: Record<string, string> = {
  'i-dress': 'icon-dress',
  'i-map': 'icon-palace',
  'i-camera': 'icon-camera',
};

/**
 * "31 August 2026", read straight out of the ISO string rather than through
 * Intl, so the server render and the browser always agree.
 */
function dateLine(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : null;
}

/**
 * A torn paper edge. The design's tear is a Canva stock image, so it is drawn
 * here instead: a seeded walk along the width, with a white fibre rim sitting
 * a little above the coloured paper. Seeded, so the server and the browser
 * draw the same edge and hydration agrees.
 */
type Edge = { rim: string; paper: string };
function tornEdge(seed: number): Edge {
  let s = seed;
  const rand = () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
  const points: [number, number][] = [];
  let y = 34;
  for (let x = 0; x <= 1200; x += 12) {
    y = Math.max(16, Math.min(50, y + (rand() - 0.5) * 10));
    points.push([x, y + (rand() - 0.5) * 4]);
  }
  const line = (lift: number) => points
    .map(([x, py], i) => `${i ? 'L' : 'M'}${x} ${(py - lift - (lift ? rand() * 5 : 0)).toFixed(1)}`)
    .join('');
  return { rim: `${line(6)}L1200 60L0 60Z`, paper: `${line(0)}L1200 60L0 60Z` };
}
const EDGES = [tornEdge(11), tornEdge(29), tornEdge(47), tornEdge(83)];

function Torn({ edge, className }: { edge: Edge; className: string }) {
  return (
    <svg className={`pd-torn ${className}`} viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true" data-reveal="tear">
      <path className="pd-torn__rim" d={edge.rim} />
      <path className="pd-torn__paper" d={edge.paper} />
    </svg>
  );
}

/** The gold fleur on its own: three petals, a stem, two leaves. */
function MarkPaths() {
  return (
    <>
      <path d="M80 1.5c-3.4 4.2-3.4 7.6 0 10.5 3.4-2.9 3.4-6.3 0-10.5z" />
      <path d="M80 12c-5.5-4.6-10.6-4.9-14.5-.9 4.4 2.6 9.4 2.9 14.5.9zM80 12c5.5-4.6 10.6-4.9 14.5-.9-4.4 2.6-9.4 2.9-14.5.9z" />
      <path d="M80 12c-1.9 3-2 6.1 0 9.5 2-3.4 1.9-6.5 0-9.5z" />
    </>
  );
}

function Mark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="62 0 36 24" aria-hidden="true">
      <MarkPaths />
    </svg>
  );
}

/**
 * The design's divider: a fleur between two hairlines. The hairlines draw out
 * from the fleur as it scrolls in; `still` is for the envelope card, which is
 * on screen before the reveal observer starts.
 */
function Fleur({ small, still }: { small?: boolean; still?: boolean }) {
  return (
    <svg
      className={`pd-fleur${small ? ' pd-fleur--sm' : ''}`}
      viewBox="0 0 160 24"
      aria-hidden="true"
      data-reveal={still ? undefined : 'draw'}
    >
      <path className="pd-fleur__line" d="M62 12H4" />
      <path className="pd-fleur__line" d="M98 12h58" />
      <g className="pd-fleur__mark">
        <MarkPaths />
        <circle cx="66" cy="12" r="1.5" />
        <circle cx="94" cy="12" r="1.5" />
      </g>
    </svg>
  );
}

/** The maroon "Save the date" pill, with a star either side, as the design sets it. */
function SaveTheDate({ href, label }: { href: string; label: string }) {
  return (
    <p className="pd-pill-row" data-reveal>
      <span className="pd-star" aria-hidden="true">✦</span>
      <a className="pd-pill" href={href}>{label}</a>
      <span className="pd-star" aria-hidden="true">✦</span>
    </p>
  );
}

export function PremDarbar({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  useReveal(open);
  const cd = useCountdown(content.iso);

  const date = dateLine(content.iso) ?? content.human;
  const paragraphs = content.story.split(/\n\s*\n/).filter(Boolean);
  // The first photograph is the full-width portrait; the second sits behind
  // the closing line.
  const [portrait, closingPhoto] = content.photos ?? [];

  const icsHref = inviteSlug
    ? `/api/ics?invite=${encodeURIComponent(inviteSlug)}`
    : previewSlug
      ? `/api/ics?preview=${encodeURIComponent(previewSlug)}`
      : null;

  const shareText = encodeURIComponent(
    `${content.a} & ${content.b} are getting married on ${content.human}. Here is their invitation: ${shareUrl}`,
  );

  /** The design sets the hashtag in bold wherever a card mentions it. */
  const withTag = (text: string): ReactNode => {
    if (!content.hashtag || !text.includes(content.hashtag)) return text;
    const [before, ...rest] = text.split(content.hashtag);
    return <>{before}<strong>{content.hashtag}</strong>{rest.join(content.hashtag)}</>;
  };

  return (
    <div className={`tpl pd ${script.variable} ${serif.variable}`} data-open={open}>
      {/* ---------------- Gate: the wax-sealed envelope ---------------- */}
      <div className="pd-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="pd-env">
          <span className="pd-env__shadow" />
          <span className="pd-env__inside" />

          {/* The card waiting inside, which rises out once the flap lifts. */}
          <div className="pd-env__card">
            <p className="pd-env__eyebrow">{content.tagline ?? t('Save the Date')}</p>
            <p className="pd-env__names">{content.a} &amp; {content.b}</p>
            <Fleur small still />
            <p className="pd-env__date">{date}</p>
          </div>

          <span className="pd-env__body" />
          <img className="pd-env__art pd-env__art--tl" src={`${P}/line-a.webp`} alt="" />
          <img className="pd-env__art pd-env__art--bl" src={`${P}/line-b.webp`} alt="" />
          <img className="pd-env__art pd-env__art--tr" src={`${P}/line-c.webp`} alt="" />
          <img className="pd-env__art pd-env__art--br" src={`${P}/line-d.webp`} alt="" />

          <div className="pd-env__flap">
            <span className="pd-env__flap-front">
              <img className="pd-env__finial" src={`${P}/finial.webp`} alt="" />
            </span>
            <span className="pd-env__flap-back" />
          </div>

          <button type="button" className="pd-seal" onClick={openGate} aria-label={t('Open the invitation')}>
            <img className="pd-seal__wax" src={`${P}/seal.webp`} alt="" />
            <span className="pd-seal__mono" aria-hidden="true">
              <i>{content.a.charAt(0)}</i>
              <img src={`${P}/seal-sprig.webp`} alt="" />
              <i>{content.b.charAt(0)}</i>
            </span>
          </button>
        </div>

        <p className="pd-gate__hint">{t('Tap the seal to open')}</p>
        <Ambient kind="spark" count={16} className="amb--in-gate" />
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Rose petals drifting over the lake. */}
        {open && <Ambient kind="petal" count={14} />}

        {/* Hero — the swan lake at sunset */}
        <section className="pd-hero">
          <span className="pd-hero__plate" aria-hidden="true" />
          <span className="pd-hero__sun" aria-hidden="true" />
          <span className="pd-hero__glint" aria-hidden="true" />
          <img className="pd-branch pd-branch--tl" src={`${P}/branch-a.webp`} alt="" />
          <img className="pd-branch pd-branch--tr" src={`${P}/branch-b.webp`} alt="" />
          <img className="pd-branch pd-branch--l" src={`${P}/branch-c.webp`} alt="" />
          <img className="pd-branch pd-branch--bl" src={`${P}/branch-d.webp`} alt="" />
          <img className="pd-branch pd-branch--br" src={`${P}/branch-e.webp`} alt="" />

          <div className="pd-hero__inner" data-stagger="150">
            <Fleur />
            <p className="pd-hero__eyebrow" data-reveal>{content.tagline ?? t('Save the Date')}</p>
            <h1 className="pd-names" data-reveal>
              <span>{content.a}</span>
              <span className="pd-names__amp" aria-hidden="true">&amp;</span>
              <span className="pd-sr"> and </span>
              <span>{content.b}</span>
            </h1>
            <Fleur small />

            <ul className="pd-facts" data-reveal>
              <li style={{ '--i': 0 } as CSSProperties}>
                <Icon name="i-calendar" />
                <span className="pd-facts__label">{t('Date')}</span>
                <span className="pd-facts__value">{date}</span>
              </li>
              <li style={{ '--i': 1 } as CSSProperties}>
                <Icon name="i-map" />
                <span className="pd-facts__label">{t('Place')}</span>
                <span className="pd-facts__value">{content.venue}</span>
              </li>
              <li style={{ '--i': 2 } as CSSProperties}>
                <img src={`${P}/icon-palace.webp`} alt="" />
                <span className="pd-facts__label">{t('City')}</span>
                <span className="pd-facts__value">{content.city}</span>
              </li>
            </ul>

            {icsHref && <SaveTheDate href={icsHref} label={t('Save the date')} />}

            {show('countdown') && (cd.done ? (
              <p className="pd-cd__done" data-reveal>{t('The celebrations have begun')}</p>
            ) : (
              <ol className="pd-cd" data-reveal="cards" aria-label={t('Countdown')}>
                {UNITS.map(([k, label], i) => (
                  <li className="pd-cd__card" key={k} style={{ '--i': i } as CSSProperties}>
                    <Mark className="pd-cd__mark" />
                    {/* Keyed on the value, so each change remounts and ticks in. */}
                    <span className="pd-cd__num" key={cd[k]}>{cd[k]}</span>
                    <span className="pd-cd__label">{t(label)}</span>
                  </li>
                ))}
              </ol>
            ))}
          </div>
        </section>

        {/* Wedding & Celebrations — the day on a gold thread */}
        <section className="pd-events" id="schedule">
          <header className="pd-head" data-stagger="130">
            <Fleur />
            <h2 className="pd-script pd-script--pair" data-reveal>
              {t('Wedding')} <span className="pd-amp">&amp;</span> {t('Celebrations')}
            </h2>
            <Fleur small />
            <p className="pd-sub" data-reveal>{t('A Day of Love & Togetherness')}</p>
          </header>

          <ol className="pd-line" data-reveal="line">
            {content.events.map((ev, i) => (
              // Each event is watched on its own, so the day fills in one hour at
              // a time as the guest scrolls down to it.
              <li className="pd-line__item" key={ev.name} data-reveal="event" style={{ '--i': i } as CSSProperties}>
                <p className="pd-line__time">{ev.when}</p>
                <span className="pd-line__node" aria-hidden="true" />
                <div className="pd-line__text">
                  <h3 className="pd-line__name">{ev.name}</h3>
                  <p className="pd-line__desc">{ev.desc}</p>
                  {/* The main venue is already on the card; only a ceremony held
                      somewhere else in it names its own spot. */}
                  {ev.venue && ev.venue !== content.venue && <p className="pd-line__where">{ev.venue}</p>}
                </div>
              </li>
            ))}
          </ol>

          <p className="pd-caps" data-reveal>{t('Together we celebrate')}</p>
          <Fleur />
        </section>

        {/* Our Story — on torn rose paper */}
        {show('story') && (
          <section className="pd-story" id="story">
            <Torn edge={EDGES[0]} className="pd-torn--story" />
            <h2 className="pd-script" data-reveal>{t('Our Story')}</h2>
            <div className="pd-story__text" data-stagger="120">
              {/* Word by word: each word is its own span, and the spaces stay
                  outside them so the line still wraps and reads normally. */}
              {paragraphs.map((p) => (
                <p className="pd-story__p" data-reveal="word" key={p}>
                  {p.split(' ').map((word, i) => (
                    <Fragment key={i}>
                      {i > 0 && ' '}
                      <span style={{ '--i': i } as CSSProperties}>{word}</span>
                    </Fragment>
                  ))}
                </p>
              ))}
            </div>
            <img className="pd-story__seal" src={`${P}/seal-roses.webp`} alt="" loading="lazy" data-reveal="scale" />
            <Fleur small />
            <p className="pd-hashtag" data-reveal>{content.hashtag}</p>
          </section>
        )}

        {/* The portrait, torn out of the page above and below */}
        {show('gallery') && portrait && (
          <section className="pd-moment">
            <img className="pd-moment__blur" src={portrait} alt="" aria-hidden="true" loading="lazy" data-reveal="photo" />
            <Torn edge={EDGES[1]} className="pd-torn--moment-top" />
            <figure className="pd-moment__print" data-reveal="rise">
              <img src={portrait} alt={content.gallery[0] || `${content.a} and ${content.b}`} loading="lazy" />
            </figure>
            <Torn edge={EDGES[2]} className="pd-torn--moment-bottom" />
          </section>
        )}

        {/* Details — and the practical strip, which is never hidden with them */}
        <section className="pd-details">
          <header className="pd-head" data-stagger="130">
            <h2 className="pd-script" data-reveal>{t('Details')}</h2>
            <Fleur small />
            <p className="pd-caps" data-reveal>{t('Our story continues')}</p>
          </header>

          {show('essentials') && (
            <ul className="pd-rows" data-stagger="140">
              {content.essentials.map((card) => (
                <li className="pd-row" key={card.title} data-reveal>
                  <span className="pd-row__icon">
                    {ICON_ART[card.icon]
                      ? <img src={`${P}/${ICON_ART[card.icon]}.webp`} alt="" loading="lazy" />
                      : <Icon name={card.icon} />}
                  </span>
                  <span className="pd-row__rule" aria-hidden="true" />
                  <div>
                    <h3 className="pd-row__title">{card.title}</h3>
                    <p className="pd-row__text">{withTag(card.text)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {icsHref && <SaveTheDate href={icsHref} label={t('Save the date')} />}
          <p className="pd-date" data-reveal>{date}</p>

          <div className="pd-extras" data-reveal>
            <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            {show('wishes') && <WishesWall wishes={wishes} />}
          </div>
        </section>

        {/* RSVP */}
        <section className="pd-respond" id="rsvp">
          <header className="pd-head" data-stagger="130">
            <Fleur small />
            <h2 className="pd-script" data-reveal>{t('RSVP')}</h2>
            <p className="pd-lead" data-reveal>{t('We would be delighted to celebrate with you.')}</p>
          </header>
          <div className="pd-card" data-reveal="card">
            <RsvpForm
              block="pd-rsvp"
              invitationId={invitationId}
              groupId={groupId}
              events={content.events}
              deadline={content.deadline}
              submitLabel={t('Send Response')}
              reveal
            />
          </div>
        </section>

        <footer className="pd-footer">
          {closingPhoto && <img className="pd-footer__photo" src={closingPhoto} alt="" loading="lazy" data-reveal="photo" />}
          <Torn edge={EDGES[3]} className="pd-torn--footer" />
          <div className="pd-footer__inner" data-stagger="140">
            <p className="pd-footer__msg" data-reveal>
              {content.closing ?? t('We can’t wait to celebrate with you!')}
            </p>
            <p className="pd-script pd-footer__names" data-reveal>{content.a} &amp; {content.b}</p>
            <Fleur small />
            <p className="pd-footer__by" data-reveal>
              Prem Darbar — an invitation by <Link href="/">VideoGiri</Link>.
            </p>
          </div>
        </footer>
      </main>

      <Chrome
        musicUrl={content.musicUrl}
        className="pd-chrome"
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
