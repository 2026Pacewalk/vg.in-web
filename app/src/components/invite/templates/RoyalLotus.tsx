'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { Marcellus, Cormorant_Garamond, Jost } from 'next/font/google';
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
import { Paisley } from '../shared/Ornaments';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/royal-lotus.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const display = Marcellus({ weight: '400', subsets: ['latin'], variable: '--font-display-rl' });
const script = Cormorant_Garamond({ weight: ['500', '600'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-script-rl' });
const body = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-body-rl' });

const DIYA_SAG = [2, 11, 19, 25, 27, 25, 19, 11, 2];
const BACK_PETALS = [-84, -56, -28, 0, 28, 56, 84];
const FRONT_PETALS = [-46, -23, 0, 23, 46];

export function RoyalLotus({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  const cd = useCountdown(content.iso);
  useReveal(open);

  const [lit, setLit] = useState(false);
  // Which prompt to show, not the words themselves — storing the translated
  // string would freeze it in whichever language was active at mount, and a
  // guest can switch language at any point.
  const [asked, setAsked] = useState<'rope' | 'lotus'>('rope');
  const prompt = t(
    asked === 'rope' ? 'Pull the rope to light our celebration' : 'Tap the lotus to join us',
  );
  const [swapping, setSwapping] = useState(false);

  const ropeRef = useRef<HTMLButtonElement>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const lotusRef = useRef<HTMLButtonElement>(null);
  const dragged = useRef(0);
  const pulling = useRef(false);
  const startY = useRef(0);

  const lightUp = useCallback(() => {
    setLit((already) => {
      if (already) return already;
      setSwapping(true);
      window.setTimeout(() => {
        setAsked('lotus');
        setSwapping(false);
      }, 420);
      window.setTimeout(() => lotusRef.current?.focus({ preventScroll: true }), 700);
      return true;
    });
  }, []);

  const MAX = 92;
  const TRIGGER = 58;

  const release = useCallback(() => {
    if (!pulling.current) return;
    pulling.current = false;
    ropeRef.current?.setAttribute('data-pulling', 'false');
    // Letting go returns the scene to rest; the transition that springs it
    // back only applies while the gate is not being pulled.
    gateRef.current?.setAttribute('data-pulling', 'false');
    gateRef.current?.style.setProperty('--pull', '0');
  }, []);

  const shareText = encodeURIComponent(
    `${content.a} & ${content.b} are getting married on ${content.human}. Here is their invitation: ${shareUrl}`,
  );

  return (
    <div
      className={`tpl rl ${display.variable} ${script.variable} ${body.variable}`}
      data-open={open}
    >
      {/* ---------------- Gate ---------------- */}
      <div ref={gateRef} className="rl-gate" data-open={open} data-lit={lit} aria-hidden={open || undefined}>
        <div className="rl-door rl-door--l" />
        <div className="rl-door rl-door--r" />
        <div className="rl-glow" />

        <div className="rl-torana" aria-hidden="true">
          {DIYA_SAG.map((sag, i) => (
            <span key={i} className="rl-diya" style={{ ['--i' as string]: i, ['--sag' as string]: `${sag}px` }}>
              <span className="rl-flame" />
              <Icon name="i-diya" />
            </span>
          ))}
        </div>

        <button
          ref={ropeRef}
          type="button"
          className="rl-rope"
          data-done={lit}
          aria-label={t('Pull the tassel to light the diyas')}
          aria-hidden={lit || undefined}
          tabIndex={lit ? -1 : 0}
          onPointerDown={(e) => {
            if (lit) return;
            pulling.current = true;
            dragged.current = 0;
            startY.current = e.clientY;
            ropeRef.current?.setAttribute('data-pulling', 'true');
            gateRef.current?.setAttribute('data-pulling', 'true');
            try { ropeRef.current?.setPointerCapture(e.pointerId); } catch { /* unsupported */ }
          }}
          onPointerMove={(e) => {
            if (!pulling.current || lit) return;
            const dy = Math.max(0, Math.min(MAX, e.clientY - startY.current));
            dragged.current = dy;
            // The painted tassel cannot move, so the scene leans towards the pull
            // instead — the feedback belongs to the artwork, not to a second rope.
            gateRef.current?.style.setProperty('--pull', String(dy));
            if (dy >= TRIGGER) { release(); lightUp(); }
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onClick={() => { if (dragged.current < TRIGGER) lightUp(); }}
        >
          <span className="rl-cord" />
          <span className="rl-tassel" />
        </button>

        <div className="rl-stage">
          {/* The announcement, held back until the rope is pulled: closed,
              the cover is only the arch and the tassel. */}
          <p className="rl-gate__sub">{t('Together with their families')}</p>
          <p className="rl-gate__names">
            {content.a}<span className="rl-gate__amp">{t('and')}</span>{content.b}
          </p>
          <p className="rl-gate__tagline">{content.tagline ?? 'Are getting married'}</p>

          <button
            ref={lotusRef}
            type="button"
            className="rl-lotus-btn"
            disabled={!lit}
            aria-label={t('Tap the lotus to open the invitation')}
            onClick={openGate}
          >
            <svg className="rl-lotus" viewBox="0 0 200 200" aria-hidden="true">
              <g>
                {BACK_PETALS.map((a, i) => (
                  <path key={`b${a}`} className="rl-petal rl-petal--back"
                    style={{ ['--a' as string]: `${a}deg`, ['--i' as string]: 6 - Math.abs(i - 3) + 3 }}
                    d="M100 152C86 124 86 84 100 46c14 38 14 78 0 106Z" />
                ))}
              </g>
              <g>
                {FRONT_PETALS.map((a, i) => (
                  <path key={`f${a}`} className="rl-petal rl-petal--front"
                    style={{ ['--a' as string]: `${a}deg`, ['--i' as string]: Math.abs(i - 2) }}
                    d="M100 152C90 130 90 100 100 74c10 26 10 56 0 78Z" />
                ))}
              </g>
              <circle className="rl-heart" cx="100" cy="146" />
            </svg>
          </button>

          <p className="rl-prompt" data-swapping={swapping}>{prompt}</p>
        </div>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Lotus petals over the palace. */}
        {open && <Ambient kind="lotus" count={13} />}

        {/* The names are set large on the cover, and the cover is aria-hidden
            once the doors open. This keeps a real heading on the page for
            search engines and screen readers without drawing it twice. */}
        <h1 className="tpl-heading">
          {content.a} {t('and')} {content.b} — {content.tagline ?? 'Are getting married'}
        </h1>

        <section className="rl-section rl-hero" data-parallax>
          <Icon name="i-mandala" className="rl-mandala" />
          <div className="rl-wrap">
            {/* The names were announced on the cover. This section is what the
                guest came for: when, where, and what to do about it. */}
            <div className="rl-rule" data-reveal>
              <Icon name="i-lotus" />
            </div>
            <div className="rl-meta" data-reveal style={{ ['--delay' as string]: '80ms' }}>
              <ScratchReveal block="rl-scratch" foil={['#C8A15A', '#F3E3BE', '#7A5B1E']}>
                {content.human}
              </ScratchReveal>
              <span>{content.venue} · {content.city}</span>
            </div>
            <div className="rl-actions" data-reveal style={{ ['--delay' as string]: '160ms' }}>
              <a className="rl-btn" href="#rsvp">{t('RSVP Now')}</a>
              <a className="rl-btn rl-btn--ghost" href="#events">{t('View Events')}</a>
            </div>

            {/* The formal line every Indian card carries, and the ceremonies
                to come — read from the couple's own schedule rather than
                written out a second time. */}
            <div className="rl-invite" data-reveal style={{ ['--delay' as string]: '240ms' }}>
              <p className="rl-invite__line">
                {content.invite ?? t('request the pleasure of your company')}
              </p>
              {content.events.length > 0 && (
                <ul className="rl-invite__events">
                  {content.events.map((ev) => (
                    <li key={ev.name}>{ev.name}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {show('countdown') && (
          <section className="rl-section" style={{ paddingBlock: 0 }}>
            <div className="rl-wrap">
              <div className="rl-head" data-reveal><p className="rl-eyebrow">{t('Counting every moment')}</p></div>
              <div className="rl-count" data-reveal>
                {cd.done ? (
                  <p className="rl-count__done">{t('Today we become one. Thank you for being here.')}</p>
                ) : (
                  ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m], [t('Seconds'), cd.s]] as const).map(([l, v]) => (
                    <div className="rl-count__box" key={l}>
                      <span className="rl-count__n">{v}</span>
                      <span className="rl-count__l">{l}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        <section className="rl-section" id="events" data-parallax>
          <div className="rl-wrap">
            <div className="rl-head" data-reveal>
              <p className="rl-eyebrow">{t('The celebration')}</p>
              <h2 className="rl-title">{t('Our ceremonies')}</h2>
              <p style={{ color: 'var(--dim)' }}>{t('Unroll any scroll for directions and details.')}</p>
            </div>
            <div className="rl-events" data-stagger="80">
              {content.events.map((ev) => (
                <details className="rl-scroll" key={ev.name} data-reveal>
                  <summary>
                    <span className="rl-scroll__icon"><Icon name={ev.icon} /></span>
                    <span className="rl-scroll__head">
                      <span className="rl-scroll__name">{ev.name}</span>
                      <span className="rl-scroll__when">{ev.when}</span>
                    </span>
                    <span className="rl-scroll__chev" aria-hidden="true" />
                  </summary>
                  <div className="rl-scroll__body">
                    <p className="rl-scroll__desc">{ev.desc}</p>
                    <p className="rl-scroll__where"><Icon name="i-map" />{ev.venue}</p>
                    <a className="rl-btn rl-btn--ghost rl-btn--sm"
                       href={mapsUrl(`${ev.venue} ${content.maps}`)}
                       target="_blank" rel="noopener noreferrer">{t('Get directions')}</a>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {show('story') && (
          <section className="rl-section rl-story">
            {/* The whole section lives inside the painting: the story in the
                clear field between the peacocks, the names in the two plates
                the artwork carries at its foot. Below 1024px the oval's
                interior is too small to read in, and the CSS lays the same
                markup out beneath the picture instead. */}
            <div className="rl-cartouche" data-reveal>
              <div className="rl-cartouche__text">
                <p className="rl-eyebrow">{t('A love story')}</p>
                <h2 className="rl-cartouche__title">{t('Meet the couple')}</h2>
                <span className="rl-cartouche__rule" aria-hidden="true" />
                <p className="rl-cartouche__story">{content.story}</p>
              </div>

              <p className="rl-cartouche__hash">{content.hashtag}</p>

              <p className="rl-plate rl-plate--l" style={{ ['--len' as string]: content.a.length }}>
                <span>{content.a}</span>
              </p>
              <p className="rl-plate rl-plate--r" style={{ ['--len' as string]: content.b.length }}>
                <span>{content.b}</span>
              </p>
            </div>
          </section>
        )}

        {show('gallery') && (
          <section className="rl-section rl-s--gallery" data-parallax>
            <div className="rl-wrap">
              <div className="rl-head" data-reveal>
                <p className="rl-eyebrow">{t('Our gallery wall')}</p>
                <h2 className="rl-title">{t('A few of our favourite days')}</h2>
              </div>
              <div className="rl-gallery" data-stagger="70">
                {content.gallery.map((caption, i) => (
                  <figure className="rl-tile" key={caption} data-reveal>
                    {content.photos?.[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="rl-tile__ph"><Icon name="i-camera" /><span>Photo {i + 1}</span></span>
                    )}
                    <figcaption className="rl-tile__cap">{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {show('essentials') && (
          <section className="rl-section rl-s--guest" data-parallax>
            <div className="rl-wrap">
              <div className="rl-head" data-reveal>
                <p className="rl-eyebrow">{t('Good to know')}</p>
                <h2 className="rl-title">{t('Guest essentials')}</h2>
              </div>
              <div className="rl-cards" data-stagger="70">
                {content.essentials.map((card) => (
                  <article className="rl-card" key={card.title} data-reveal>
                    <span className="rl-card__icon"><Icon name={card.icon} /></span>
                    <h3>{card.title}</h3>
                    <p>{card.text}</p>
                    {card.icon === 'i-map' && (
                      <a className="rl-btn rl-btn--ghost rl-btn--sm" href={mapsUrl(content.maps)}
                         target="_blank" rel="noopener noreferrer">{t('Open in Maps')}</a>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Calendar, forecast and live stream — the practical strip. */}
        <section className="rl-section" style={{ paddingTop: 0 }}>
          <div className="rl-wrap">
            <div data-reveal>
              {show('wishes') && <WishesWall wishes={wishes} />}
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            </div>
          </div>
        </section>


        <section className="rl-section" id="rsvp" data-parallax>
          <div className="rl-wrap--tight">
            <div className="rl-head" data-reveal>
              <p className="rl-eyebrow">{t('Kindly respond')}</p>
              <h2 className="rl-title">{t('Will you be there?')}</h2>
            </div>
            <div data-reveal style={{ position: 'relative' }}>
              <Paisley className="rl-paisley rl-paisley--tl" />
              <Paisley className="rl-paisley rl-paisley--br" />
              <RsvpForm
                block="rl-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
              />
            </div>
          </div>
        </section>

        <footer className="rl-footer" data-parallax>
          <div className="rl-wrap--tight">
            <div className="rl-rule" data-reveal><Icon name="i-lotus" /></div>
            <p className="rl-footer__msg" data-reveal>
              {content.closing ?? 'With all our love,'}<br />{content.a} &amp; {content.b}
            </p>
            <p className="rl-footer__sub" data-reveal>{t('You make this moment complete.')}</p>
            <p className="rl-footer__date" data-reveal>{content.stamp}</p>
            <p className="rl-footer__by" data-reveal>
              Royal Lotus — a wedding invitation website by <Link href="/">VideoGiri</Link>.
            </p>
          </div>
        </footer>
      </main>

      <Chrome
          musicUrl={content.musicUrl}
        className="rl-chrome"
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
