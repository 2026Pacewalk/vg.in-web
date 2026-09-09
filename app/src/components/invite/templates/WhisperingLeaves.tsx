'use client';

import Link from 'next/link';
import { Cormorant_Garamond, Karla } from 'next/font/google';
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
import '@/styles/templates/whispering-leaves.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const display = Cormorant_Garamond({
  weight: ['300', '400', '500'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-display-wl',
});
const body = Karla({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-body-wl' });

/** Drifting leaves behind the envelope — fixed offsets, no randomness on SSR. */
const DRIFT = [
  { left: '12%', size: 26, delay: '0s', dur: '15s' },
  { left: '28%', size: 18, delay: '3.5s', dur: '18s' },
  { left: '52%', size: 30, delay: '7s', dur: '13s' },
  { left: '71%', size: 20, delay: '1.8s', dur: '17s' },
  { left: '88%', size: 24, delay: '5.2s', dur: '16s' },
];

/** Fixed tilts so the scatter looks hand-placed but renders identically. */
const TILTS = ['-2.5deg', '1.8deg', '-1.2deg', '2.6deg', '-2deg', '1.4deg'];

export function WhisperingLeaves({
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
    <div className={`tpl wl ${display.variable} ${body.variable}`} data-open={open}>
      {/* ---------------- Gate: the envelope ---------------- */}
      <div className="wl-gate" data-open={open} aria-hidden={open || undefined}>
        {DRIFT.map((d, i) => (
          <span
            key={i}
            className="wl-drift"
            style={{
              left: d.left, width: d.size, height: d.size,
              animationDelay: d.delay, animationDuration: d.dur,
            }}
            aria-hidden="true"
          >
            <Icon name="i-leaf" />
          </span>
        ))}

        <div className="wl-envelope">
          <div className="wl-flap" />
          <div className="wl-envelope__inner">
            <p className="wl-envelope__label">{t('You are invited')}</p>
            <p className="wl-envelope__names">{content.a} &amp; {content.b}</p>
            <button type="button" className="wl-seal" onClick={openGate} aria-label="Open the envelope">
              <Icon name="i-leaf" />
            </button>
            <p className="wl-gate__hint">{t('Break the seal')}</p>
          </div>
        </div>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Leaves drifting over the garden. */}
        {open && <Ambient kind="leaf" count={13} />}

        {/* Hero — hard left, mark breaking the grid on the right.
            The countdown guard belongs on the countdown alone: it used to wrap
            this whole section, so a couple who switched the countdown off lost
            their own names, the date and both buttons with it. */}
        <section className="wl-section wl-hero" data-parallax>
            <Icon name="i-leaf" className="wl-hero__leaf" />
            <div className="wl-wrap">
              <div className="wl-bay">
                <div className="wl-bay__left">
                  <p className="wl-eyebrow" data-reveal>{t('Together with their families')}</p>
                  <h1 className="wl-hero__names" data-reveal style={{ ['--delay' as string]: '90ms' }}>
                    {content.a}<em>{t('and')}</em>{content.b}
                  </h1>
                  <div className="wl-hero__meta" data-reveal style={{ ['--delay' as string]: '190ms' }}>
                    <ScratchReveal block="wl-scratch" label="Scratch for the date" foil={['#B9C4A8', '#EDEFE4', '#7D9070']}>
                      <span className="wl-hero__date">{content.human}</span>
                    </ScratchReveal>
                    <p className="wl-hero__where">{content.venue} · {content.city}</p>
                  </div>
                  <div className="wl-hero__actions" data-reveal style={{ ['--delay' as string]: '270ms' }}>
                    <a className="wl-btn" href="#rsvp">{t('Let them know')}</a>
                    <a className="wl-btn wl-btn--ghost" href="#days">{t('The days')}</a>
                  </div>
                  {show('countdown') && (
                    <div className="wl-count" data-reveal style={{ ['--delay' as string]: '350ms' }}>
                      {cd.done ? (
                        <p className="wl-count__done">{t('Today is the day.')}</p>
                      ) : (
                        ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m]] as const).map(([l, v]) => (
                          <span className="wl-count__unit" key={l}>
                            <span className="wl-count__n">{v}</span>
                            <span className="wl-count__l">{l}</span>
                          </span>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

        {/* Ceremonies down a vine — pushed right */}
        <section className="wl-section wl-s--programme" id="days" data-parallax>
          <div className="wl-wrap">
            <div className="wl-bay">
              <div className="wl-bay__narrow">
                <p className="wl-eyebrow" data-reveal>{t('What happens when')}</p>
                <h2 className="wl-title" data-reveal>{t('The days')}</h2>
                <p className="wl-lede" data-reveal>
                  {t('A slow weekend rather than a schedule. Come to what you can.')}
                </p>
              </div>
              <div className="wl-bay__end" style={{ marginTop: '2rem' }}>
                <div className="wl-vine" data-stagger="90">
                  {content.events.map((ev) => (
                    <article className="wl-stop" key={ev.name} data-reveal>
                      <span className="wl-stop__node"><Icon name={ev.icon} /></span>
                      <p className="wl-stop__when">{ev.when}</p>
                      <h3 className="wl-stop__name">{ev.name}</h3>
                      <p className="wl-stop__desc">{ev.desc}</p>
                      <p className="wl-stop__where"><Icon name="i-map" />{ev.venue}</p>
                      <a className="wl-stop__map" href={mapsUrl(`${ev.venue} ${content.maps}`)}
                         target="_blank" rel="noopener noreferrer">{t('Directions')}</a>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Story — pinned left again */}
        {show('story') && (
          <section className="wl-section wl-s--story" data-parallax>
            <div className="wl-wrap">
              <div className="wl-bay">
                <div className="wl-bay__narrow">
                  <p className="wl-eyebrow" data-reveal>{t('How we met')}</p>
                  <h2 className="wl-title" data-reveal>{t('The short version')}</h2>
                </div>
                <div className="wl-bay__end">
                  <p className="wl-story__text" data-reveal>{content.story}</p>
                  <p className="wl-story__tag" data-reveal>{content.hashtag}</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Scattered polaroids */}
        {show('gallery') && (
          <section className="wl-section wl-s--gallery" data-parallax>
            <div className="wl-wrap">
              <div className="wl-bay__narrow">
                <p className="wl-eyebrow" data-reveal>{t('Moments')}</p>
                <h2 className="wl-title" data-reveal>{t('Bits of the last six years')}</h2>
              </div>
              <div className="wl-scatter" data-stagger="70">
                {content.gallery.map((caption, i) => (
                  <figure className="wl-polaroid" key={caption} data-reveal
                          style={{ ['--tilt' as string]: TILTS[i % TILTS.length] }}>
                    <div className="wl-polaroid__img">
                      {content.photos?.[i] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                      ) : (
                        <span className="wl-polaroid__ph"><Icon name="i-camera" /><span>Photo {i + 1}</span></span>
                      )}
                    </div>
                    <figcaption className="wl-polaroid__cap">{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Notes as prose */}
        {show('essentials') && (
          <section className="wl-section wl-s--guest" data-parallax>
            <div className="wl-wrap">
              <div className="wl-bay">
                <div className="wl-bay__narrow">
                  <p className="wl-eyebrow" data-reveal>{t('Notes for you')}</p>
                  <h2 className="wl-title" data-reveal>{t('A few practical things')}</h2>
                </div>
                <div className="wl-bay__end">
                  <div className="wl-notes" data-stagger="70">
                    {content.essentials.map((note) => (
                      <div key={note.title} data-reveal>
                        <p className="wl-note__k">{note.title}</p>
                        <p className="wl-note__v">{note.text}</p>
                      </div>
                    ))}
                    <div data-reveal>
                      <p className="wl-note__k">{t('Getting there')}</p>
                      <p className="wl-note__v">
                        {content.venueFull}
                        {' — '}
                        <a className="wl-stop__map" href={mapsUrl(content.maps)} target="_blank" rel="noopener noreferrer">
                          {t('open in Maps')}
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Calendar, forecast and live stream — the practical strip. */}
        <section className="wl-section" style={{ paddingTop: 0 }}>
          <div className="wl-wrap">
            <div data-reveal>
              {show('wishes') && <WishesWall wishes={wishes} />}
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            </div>
          </div>
        </section>


        <section className="wl-section wl-s--rsvp" id="rsvp" data-parallax>
          <div className="wl-wrap">
            <div className="wl-bay__narrow">
              <p className="wl-eyebrow" data-reveal>{t('Kindly respond')}</p>
              <h2 className="wl-title" data-reveal>{t('Will you come?')}</h2>
            </div>
            <div data-reveal>
              <RsvpForm
                block="wl-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                submitLabel="Send it"
              />
            </div>
          </div>
        </section>

        <footer className="wl-footer" data-parallax>
          <div className="wl-wrap">
            <div className="wl-bay__narrow">
              <p className="wl-footer__msg" data-reveal>
                {content.closing ?? 'With love,'}<br />{content.a} &amp; {content.b}
              </p>
              <p className="wl-footer__sub" data-reveal>{t('Thank you for being part of it.')}</p>
              <p className="wl-footer__date" data-reveal>{content.stamp}</p>
              <p className="wl-footer__by" data-reveal>
                Whispering Leaves — an invitation by <Link href="/">VideoGiri</Link>.
              </p>
            </div>
          </div>
        </footer>
      </main>

      <Chrome
          musicUrl={content.musicUrl}
        className="wl-chrome"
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
