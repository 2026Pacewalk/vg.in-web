'use client';

import Link from 'next/link';
import { Cinzel, Cormorant_Garamond, Jost } from 'next/font/google';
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
import { CornerFlourish } from '../shared/Ornaments';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/crimson-royale.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const display = Cinzel({ weight: ['400', '600'], subsets: ['latin'], variable: '--font-display-cr' });
const script = Cormorant_Garamond({ weight: ['400', '500'], style: ['normal', 'italic'], subsets: ['latin'], variable: '--font-script-cr' });
const body = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-body-cr' });

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/* Lanterns hanging from the arcade. Each gets its own drop and sway delay so
   the row never reads as a machine-stamped repeat. */
const LANTERNS = [
  { left: '11%', drop: '17%', delay: '0s' },
  { left: '25%', drop: '11%', delay: '0.7s' },
  { left: '50%', drop: '22%', delay: '1.4s' },
  { left: '75%', drop: '11%', delay: '0.4s' },
  { left: '89%', drop: '17%', delay: '1.1s' },
];

export function CrimsonRoyale({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  const cd = useCountdown(content.iso);
  useReveal(open);

  const shareText = encodeURIComponent(
    `${content.a} & ${content.b} are getting married on ${content.human}. Here is their invitation: ${shareUrl}`,
  );

  return (
    <div className={`tpl cr ${display.variable} ${script.variable} ${body.variable}`} data-open={open}>
      {/* ---------------- Gate: velvet, a gold arcade, and a wax seal ---------------- */}
      <div className="cr-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="cr-curtain cr-curtain--l" />
        <div className="cr-curtain cr-curtain--r" />
        <div className="cr-pelmet" />

        <div className="cr-arcade" aria-hidden="true">
          <span className="cr-arch cr-arch--l" />
          <span className="cr-arch cr-arch--c" />
          <span className="cr-arch cr-arch--r" />
          {LANTERNS.map((l) => (
            <span
              className="cr-lantern"
              key={l.left}
              style={{
                ['--x' as string]: l.left,
                ['--drop' as string]: l.drop,
                ['--delay' as string]: l.delay,
              }}
            >
              <i className="cr-lantern__chain" />
              <i className="cr-lantern__body" />
            </span>
          ))}
        </div>

        <div className="cr-stage">
          <p className="cr-gate__label">{t('You are invited to the wedding of')}</p>
          <p className="cr-gate__names">
            {content.a}<span className="cr-gate__amp">&amp;</span>{content.b}
          </p>
          <p className="cr-gate__date">{content.stamp}</p>

          {/* The wax seal. Pressing it breaks the seal and parts the curtains. */}
          <button type="button" className="cr-seal" onClick={openGate} aria-label={t('Open the envelope')}>
            <span className="cr-seal__wax"><Icon name="i-orn" /></span>
            <span className="cr-seal__label">{t('Open the envelope')}</span>
          </button>
        </div>

        <div className="cr-orchids" aria-hidden="true" />

        {/* Gold dust rising off the lanterns, only while the gate is up. */}
        <Ambient kind="spark" count={16} className="amb--in-gate" />
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Orchid petals drifting over the whole invitation. */}
        {open && <Ambient kind="petal" count={14} />}

        <div className="cr-frame">
          <CornerFlourish className="cr-flourish cr-flourish--tl" />
          <CornerFlourish className="cr-flourish cr-flourish--tr" />
          <section className="cr-section cr-hero" data-parallax>
            <div className="cr-wrap">
              <p className="cr-hero__sub" data-reveal>{t('Together with their families')}</p>
              <h1 className="cr-hero__names" data-reveal style={{ ['--delay' as string]: '90ms' }}>
                {content.a}<span className="cr-hero__amp">{t('and')}</span>{content.b}
              </h1>
              <p className="cr-hero__sub" data-reveal style={{ ['--delay' as string]: '180ms' }}>
                {content.tagline ?? 'Request the pleasure of your company'}
              </p>
              <div className="cr-hero__meta" data-reveal style={{ ['--delay' as string]: '260ms' }}>
                <ScratchReveal block="cr-scratch" foil={['#D4AF6A', '#F0DCAE', '#8A6A24']}>
                  {content.human}
                </ScratchReveal>
                <span>{content.venue} · {content.city}</span>
              </div>
              <div className="cr-hero__actions" data-reveal style={{ ['--delay' as string]: '340ms' }}>
                <a className="cr-btn cr-btn--solid" href="#rsvp">{t('Reserve your seat')}</a>
                <a className="cr-btn" href="#programme">{t('The programme')}</a>
              </div>
            </div>
          </section>

          {show('countdown') && (
            <section className="cr-section" style={{ paddingBlock: 0 }}>
              <div className="cr-wrap">
                <div className="cr-count" data-reveal>
                  {cd.done ? (
                    <p className="cr-count__done">{t('Tonight the curtain rises.')}</p>
                  ) : (
                    ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m], [t('Seconds'), cd.s]] as const).map(([l, v]) => (
                      <span className="cr-count__unit" key={l}>
                        <span className="cr-count__n">{v}</span>
                        <span className="cr-count__l">{l}</span>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* ---------------- The programme, printed on parchment ---------------- */}
        <section className="cr-section cr-paper cr-paper--programme" id="programme" data-parallax>
          <div className="cr-wrap">
            <div className="cr-plate" data-reveal="scale">
              <div className="cr-head">
                <span className="cr-orn"><Icon name="i-orn" /></span>
                <p className="cr-eyebrow">{t('In four acts')}</p>
                <h2 className="cr-title">{t('The programme')}</h2>
              </div>

              <div className="cr-playbill" data-stagger="70">
                {content.events.map((ev, i) => (
                  <article className="cr-act" key={ev.name} data-reveal>
                    <span className="cr-act__no">{t('Act')} {ROMAN[i] ?? i + 1}</span>
                    <h3 className="cr-act__name">{ev.name}</h3>
                    <span className="cr-act__when">{ev.when}</span>
                    <div className="cr-act__detail">
                      <p className="cr-act__desc">{ev.desc}</p>
                      <p className="cr-act__where"><Icon name="i-map" />{ev.venue}</p>
                      <a className="cr-btn cr-btn--sm cr-act__map"
                         href={mapsUrl(`${ev.venue} ${content.maps}`)}
                         target="_blank" rel="noopener noreferrer">{t('Directions')}</a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- A note from the players ---------------- */}
        {show('story') && (
          <section className="cr-section cr-lake" data-parallax>
            <div className="cr-wrap--tight">
              <div className="cr-head" data-reveal>
                <p className="cr-eyebrow">{t('A note from the players')}</p>
                <h2 className="cr-title">{t('How it began')}</h2>
              </div>
              <div className="cr-note" data-reveal>
                <p>{content.story}</p>
              </div>
              <p className="cr-note__tag" data-reveal>{content.hashtag}</p>
            </div>
          </section>
        )}

        {/* ---------------- From the archive: the reel, and one large still ---------------- */}
        {show('gallery') && (
          <section className="cr-section cr-archive" data-parallax>
            <div className="cr-archive__grid">
              <div className="cr-archive__reel">
                <div className="cr-head cr-head--left" data-reveal="left">
                  <p className="cr-eyebrow">{t('Stills')}</p>
                  <h2 className="cr-title">{t('From the archive')}</h2>
                </div>
                <div className="cr-strip" data-reveal="left">
                  <div className="cr-strip__inner">
                    {content.gallery.map((caption, i) => (
                      <figure className="cr-cell" key={caption}>
                        {content.photos?.[i] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                        ) : (
                          <span className="cr-cell__ph"><Icon name="i-camera" /><span>{t('Frame')} {i + 1}</span></span>
                        )}
                        <figcaption className="cr-cell__cap">{caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
                <p className="cr-strip__hint">{t('Scroll the strip →')}</p>
              </div>

              {/* The large still, on the couple's first photograph when there is one. */}
              <div
                className="cr-archive__still"
                data-reveal
                style={content.photos?.[0] ? { backgroundImage: `url(${content.photos[0]})` } : undefined}
              >
                {!content.photos?.[0] && <span className="cr-archive__ph"><Icon name="i-camera" /></span>}
              </div>
            </div>
          </section>
        )}

        {/* ---------------- House notes, in the garden ----------------
            The guard covers the notes list alone. Calendar, forecast and the
            live stream are practical things a guest needs, and hiding the
            house notes must not take them down with it. */}
        <section className="cr-section cr-paper cr-paper--garden" data-parallax>
          <div className="cr-wrap--tight">
            {show('essentials') && (
              <>
                <div className="cr-head" data-reveal>
                  <p className="cr-eyebrow">{t('For our guests')}</p>
                  <h2 className="cr-title">{t('House notes')}</h2>
                </div>
                <div className="cr-notes" data-stagger="60">
                  {content.essentials.map((card) => (
                    <div className="cr-notes__row" key={card.title} data-reveal>
                      <span className="cr-notes__k">{card.title}</span>
                      <span className="cr-notes__v">{card.text}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Save the date sits here in the mockup. GuestExtras already
                draws that panel and its button downloads a real .ics, so it
                takes the spot rather than standing beside a decorative twin.
                Both it and the wishes wall are built on currentColor, so they
                pick up the cream palette from the section around them. */}
            <div className="cr-extras" data-reveal>
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
              {show('wishes') && <WishesWall wishes={wishes} />}
            </div>
          </div>
        </section>

        {/* ---------------- Reserve your seat ---------------- */}
        <section className="cr-section cr-pond" id="rsvp" data-parallax>
          <div className="cr-wrap--tight">
            <div className="cr-plate cr-plate--rsvp" data-reveal="scale">
              <div className="cr-head">
                <span className="cr-orn"><Icon name="i-rings" /></span>
                <p className="cr-eyebrow">{t('Kindly respond')}</p>
                <h2 className="cr-title">{t('Reserve your seat')}</h2>
              </div>
              <RsvpForm
                block="cr-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                submitLabel="Reserve"
              />
            </div>
          </div>
        </section>

        <footer className="cr-footer" data-parallax>
          <div className="cr-wrap--tight">
            <span className="cr-footer__orn" data-reveal><Icon name="i-orn" /></span>
            <p className="cr-footer__msg" data-reveal>{content.a} &amp; {content.b}</p>
            <p className="cr-footer__sub" data-reveal>
              {content.closing ?? 'Curtain call — we hope to see you there.'}
            </p>
            <p className="cr-footer__date" data-reveal>{content.stamp}</p>
            <p className="cr-footer__by" data-reveal>
              Crimson Royale — a wedding invitation website by <Link href="/">VideoGiri</Link>.
            </p>
          </div>
        </footer>
      </main>

      <Chrome
        musicUrl={content.musicUrl}
        className="cr-chrome"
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
