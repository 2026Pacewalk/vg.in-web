'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { Yeseva_One, Cormorant_Infant, Mulish } from 'next/font/google';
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
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/saat-phere.css';

const display = Yeseva_One({ weight: '400', subsets: ['latin'], variable: '--font-display-sp' });
const script = Cormorant_Infant({
  weight: ['400', '500'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-script-sp',
});
const body = Mulish({ weight: ['300', '400', '600'], subsets: ['latin'], variable: '--font-body-sp' });

/** The seven pheras, as angles around the fire. */
const PHERE = [-90, -38, 14, 66, 118, 170, 222];

export function SaatPhere({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  const cd = useCountdown(content.iso);
  useReveal(open);

  // How many of the seven rounds have been walked. The gate opens on the last.
  const [round, setRound] = useState(0);
  const walking = useRef(false);

  const walk = useCallback(() => {
    if (walking.current) return;
    walking.current = true;

    // Each round lights the next diya. Seven taps would be tedious, so one
    // tap walks all seven — the guest sees the circuit, not a chore.
    let n = 0;
    const step = () => {
      n += 1;
      setRound(n);
      if (n < 7) window.setTimeout(step, 340);
    };
    step();
  }, []);

  const lit = round >= 7;
  const shareText = encodeURIComponent(
    `${content.a} & ${content.b} are getting married on ${content.human}. Here is their invitation: ${shareUrl}`,
  );

  return (
    <div
      className={`tpl sp ${display.variable} ${script.variable} ${body.variable}`}
      data-open={open}
    >
      {/* ---------------- Gate: the seven pheras ---------------- */}
      <div className="sp-gate" data-open={open} data-lit={lit} aria-hidden={open || undefined}>
        <div className="sp-gate__art" />

        <div className="sp-stage">
          <p className="sp-gate__sub">{t('Together with their families')}</p>
          <p className="sp-gate__names">
            {content.a}<span className="sp-gate__amp">{t('and')}</span>{content.b}
          </p>
          <p className="sp-gate__tagline">{content.tagline ?? 'Are getting married'}</p>

          {/* The fire, and seven diyas around it. */}
          <button
            type="button"
            className="sp-agni"
            data-round={round}
            aria-label={t('Walk the seven rounds to open the invitation')}
            onClick={lit ? openGate : walk}
          >
            <span className="sp-agni__ring" aria-hidden="true">
              {PHERE.map((deg, i) => (
                <span
                  key={deg}
                  className="sp-diya"
                  data-on={i < round}
                  style={{ ['--deg' as string]: `${deg}deg` }}
                >
                  <Icon name="i-diya" />
                </span>
              ))}
            </span>
            <span className="sp-agni__flame" aria-hidden="true">
              <span /><span /><span />
            </span>
          </button>

          <p className="sp-prompt">
            {lit
              ? t('The seven rounds are walked — step inside')
              : `${t('Walk the seven rounds')}${round ? ` · ${round}/7` : ''}`}
          </p>
        </div>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Gold dust off the seven diyas. */}
        {open && <Ambient kind="spark" count={16} />}

        {/* The names are set large on the cover, and the cover is aria-hidden
            once it opens. This keeps a real heading on the page. */}
        <h1 className="tpl-heading">
          {content.a} {t('and')} {content.b} — {content.tagline ?? 'Are getting married'}
        </h1>

        {/* --- The couple, on the palace garden --- */}
        <section className="sp-section sp-hero">
          <div className="sp-wrap">
            <p className="sp-eyebrow" data-reveal>{t('You are invited')}</p>
            <p className="sp-names" data-reveal style={{ ['--delay' as string]: '90ms' }}>
              {content.a}<span className="sp-amp">{t('and')}</span>{content.b}
            </p>
            <span className="sp-rule" data-reveal style={{ ['--delay' as string]: '160ms' }} />
            <div className="sp-when" data-reveal style={{ ['--delay' as string]: '220ms' }}>
              <ScratchReveal block="sp-scratch" foil={['#C9A227', '#F7EBC8', '#7A5B1E']}>
                {content.human}
              </ScratchReveal>
              <p className="sp-where">{content.venue} · {content.city}</p>
            </div>
            <div className="sp-actions" data-reveal style={{ ['--delay' as string]: '300ms' }}>
              <a className="sp-btn" href="#rsvp">{t('RSVP Now')}</a>
              <a className="sp-btn sp-btn--ghost" href="#events">{t('View Events')}</a>
            </div>
          </div>
        </section>

        {/* --- Countdown, on the moonlit garden --- */}
        {show('countdown') && (
          <section className="sp-section sp-night">
            <div className="sp-wrap">
              <p className="sp-eyebrow" data-reveal>{t('Counting every moment')}</p>
              <div className="sp-count" data-reveal>
                {cd.done ? (
                  <p className="sp-count__done">{t('Today, by His grace.')}</p>
                ) : (
                  ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m], [t('Seconds'), cd.s]] as const).map(
                    ([l, v]) => (
                      <div className="sp-count__unit" key={l}>
                        <span className="sp-count__n">{v}</span>
                        <span className="sp-count__l">{l}</span>
                      </div>
                    ),
                  )
                )}
              </div>
            </div>
          </section>
        )}

        {/* --- Ceremonies, as mehrab cards --- */}
        <section className="sp-section sp-events" id="events">
          <div className="sp-wrap">
            <div className="sp-head" data-reveal>
              <p className="sp-eyebrow">{t('The celebration')}</p>
              <h2 className="sp-title">{t('Our ceremonies')}</h2>
              <span className="sp-divider" aria-hidden="true" />
            </div>
            <div className="sp-cards" data-stagger="80">
              {content.events.map((ev) => (
                <article className="sp-card" key={ev.name} data-reveal>
                  <span className="sp-card__icon"><Icon name={ev.icon} /></span>
                  <h3 className="sp-card__name">{ev.name}</h3>
                  <p className="sp-card__when">{ev.when}</p>
                  <p className="sp-card__venue">{ev.venue}</p>
                  <p className="sp-card__desc">{ev.desc}</p>
                  <a
                    className="sp-card__map"
                    href={mapsUrl(`${ev.venue} ${content.maps}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('Get directions')}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* --- The story, written on a patra --- */}
        {show('story') && (
          <section className="sp-section sp-story">
            <div className="sp-scroll" data-reveal>
              <div className="sp-scroll__inner">
                <p className="sp-eyebrow sp-eyebrow--dark">{t('How it began')}</p>
                <h2 className="sp-scroll__title">{t('Meet the couple')}</h2>
                <p className="sp-scroll__text">{content.story}</p>
                <p className="sp-scroll__hash">{content.hashtag}</p>
              </div>
            </div>
          </section>
        )}

        {/* --- The palace across the water --- */}
        <section className="sp-lake" aria-hidden="true" />

        {/* --- Gallery --- */}
        {show('gallery') && (
          <section className="sp-section sp-gallery-sec">
            <div className="sp-wrap">
              <div className="sp-head" data-reveal>
                <p className="sp-eyebrow">{t('Photographs')}</p>
                <h2 className="sp-title">{t('Moments')}</h2>
                <span className="sp-divider" aria-hidden="true" />
              </div>
              <div className="sp-gallery" data-stagger="70">
                {content.gallery.map((caption, i) => (
                  <figure className="sp-shot" key={caption + i} data-reveal>
                    {content.photos?.[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element -- arbitrary user URLs
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="sp-shot__blank"><Icon name="i-camera" /></span>
                    )}
                    <figcaption>{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* --- Guest essentials --- */}
        {show('essentials') && (
          <section className="sp-section sp-notes">
            <div className="sp-wrap">
              <div className="sp-head" data-reveal>
                <p className="sp-eyebrow">{t('Good to know')}</p>
                <h2 className="sp-title">{t('Guest essentials')}</h2>
                <span className="sp-divider" aria-hidden="true" />
              </div>
              <div className="sp-notes__grid" data-stagger="70">
                {content.essentials.map((card) => (
                  <article className="sp-note" key={card.title} data-reveal>
                    <span className="sp-note__icon"><Icon name={card.icon} /></span>
                    <h3>{card.title}</h3>
                    <p>{card.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* --- Wishes and the guest strip --- */}
        <section className="sp-section sp-section--tight">
          <div className="sp-wrap" data-reveal>
            {show('wishes') && <WishesWall wishes={wishes} />}
            <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
          </div>
        </section>

        {/* --- RSVP --- */}
        <section className="sp-section sp-rsvp-sec" id="rsvp">
          <div className="sp-wrap--tight">
            <div className="sp-head" data-reveal>
              <p className="sp-eyebrow">{t('Kindly respond')}</p>
              <h2 className="sp-title">{t('Will you join us?')}</h2>
              <span className="sp-divider" aria-hidden="true" />
            </div>
            <div data-reveal>
              <RsvpForm
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                block="sp-rsvp"
              />
            </div>
          </div>
        </section>

        <footer className="sp-footer">
          <p className="sp-footer__closing" data-reveal>
            {content.closing ?? 'With all our love,'}<br />{content.a} &amp; {content.b}
          </p>
          <p className="sp-footer__date" data-reveal>{content.stamp}</p>
          <p className="sp-footer__credit">
            Saat Phere — an invitation by{' '}
            <Link href={backHref}>VideoGiri</Link>
          </p>
        </footer>
      </main>

      <Chrome
        musicUrl={content.musicUrl}
        open={open}
        backHref={backHref}
        backLabel={backLabel}
        shareText={shareText}
        musicOn={musicOn}
        toggleMusic={toggleMusic}
        audioRef={audioRef}
        className="sp-chrome"
      />
    </div>
  );
}
