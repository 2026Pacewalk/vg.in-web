'use client';

import Link from 'next/link';
import { Fraunces, Jost } from 'next/font/google';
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
import '@/styles/templates/peacock-blue.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const display = Fraunces({
  weight: ['400', '500'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-display-pb',
});
const body = Jost({ weight: ['300', '400'], subsets: ['latin'], variable: '--font-body-pb' });

const pad = (n: number) => String(n).padStart(2, '0');

export function PeacockBlue({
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
    <div className={`tpl pb ${display.variable} ${body.variable}`} data-open={open}>
      {/* ---------------- Gate: the line ---------------- */}
      <div className="pb-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="pb-gate__inner">
          <span className="pb-rule" />
          <p className="pb-gate__names">
            {content.a}<br />{content.b}
          </p>
          {/* No date here — it lives under the scratch card inside. */}
          <div className="pb-gate__meta">
            <span>{content.venue}</span>
            <span>{content.city}</span>
          </div>
          <span className="pb-rule" style={{ animationDelay: '0.25s' }} />
          <button type="button" className="pb-open" onClick={openGate}>
            {t('Open')}
          </button>
        </div>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* The shimmer off a peacock feather. */}
        {open && <Ambient kind="spark" count={15} />}

        <section className="pb-section pb-hero">
          <div className="pb-wrap">
            <h1 className="pb-hero__names" data-reveal>
              <span>{content.a}</span>
              <span><em>&amp;</em> {content.b}</span>
            </h1>

            <div className="pb-hero__meta" data-reveal style={{ ['--delay' as string]: '120ms' }}>
              <div>
                <p className="pb-hero__k">{t('Date')}</p>
                <ScratchReveal block="pb-scratch" label="Scratch" foil={['#2B7D92', '#8FD6E6', '#123B47']}>
                  <span className="pb-hero__v">{content.human}</span>
                </ScratchReveal>
              </div>
              <div>
                <p className="pb-hero__k">{t('Place')}</p>
                <p className="pb-hero__v">{content.venue}</p>
              </div>
              <div>
                <p className="pb-hero__k">{t('City')}</p>
                <p className="pb-hero__v">{content.city}</p>
              </div>
              <div>
                <p className="pb-hero__k">{t('Status')}</p>
                <p className="pb-hero__v">{content.tagline ?? 'Getting married'}</p>
              </div>
            </div>

            <div className="pb-hero__actions" data-reveal style={{ ['--delay' as string]: '200ms' }}>
              <a className="pb-link" href="#rsvp">{t('RSVP')}</a>
              <a className="pb-link" href="#schedule">{t('Schedule')}</a>
              <a className="pb-link" href={mapsUrl(content.maps)} target="_blank" rel="noopener noreferrer">{t('Map')}</a>
            </div>
          </div>
        </section>

        {show('countdown') && (
          <section className="pb-section" style={{ paddingBlock: 0 }}>
            <div className="pb-wrap">
              <div className="pb-label" data-reveal>
                <span className="pb-label__no">01</span>
                <span className="pb-label__text">{t('Until then')}</span>
              </div>
              <div className="pb-count" data-reveal>
                {cd.done ? (
                  <p className="pb-count__done">{t('Today.')}</p>
                ) : (
                  ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m], [t('Seconds'), cd.s]] as const).map(([l, v]) => (
                    <div className="pb-count__unit" key={l}>
                      <span className="pb-count__n">{v}</span>
                      <span className="pb-count__l">{l}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        <section className="pb-section" id="schedule">
          <div className="pb-wrap">
            <div className="pb-label" data-reveal>
              <span className="pb-label__no">02</span>
              <span className="pb-label__text">{t('Schedule')}</span>
            </div>
            <div className="pb-schedule" data-stagger="70">
              {content.events.map((ev, i) => (
                <article className="pb-row" key={ev.name} data-reveal>
                  <span className="pb-row__no">{pad(i + 1)}</span>
                  <div>
                    <h3 className="pb-row__name">{ev.name}</h3>
                    <p className="pb-row__when">{ev.when}</p>
                  </div>
                  <p className="pb-row__desc">
                    {ev.desc}
                    <span className="pb-row__venue">{ev.venue}</span>
                  </p>
                  <a className="pb-link pb-row__map" href={mapsUrl(`${ev.venue} ${content.maps}`)}
                     target="_blank" rel="noopener noreferrer">{t('Map')}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {show('story') && (
          <section className="pb-section">
            <div className="pb-wrap">
              <div className="pb-label" data-reveal>
                <span className="pb-label__no">03</span>
                <span className="pb-label__text">Us</span>
              </div>
              <p className="pb-story" data-reveal>{content.story}</p>
              <p className="pb-story__tag" data-reveal>{content.hashtag}</p>
            </div>
          </section>
        )}

        {show('gallery') && (
          <section className="pb-section" style={{ paddingBottom: 0 }}>
            <div className="pb-wrap">
              <div className="pb-label" data-reveal>
                <span className="pb-label__no">04</span>
                <span className="pb-label__text">{t('Photographs')}</span>
              </div>
            </div>
            <div className="pb-shots">
              {content.gallery.map((caption, i) => (
                <figure className="pb-shot" key={caption} data-reveal>
                  <div className="pb-shot__img">
                    {content.photos?.[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="pb-shot__ph"><Icon name="i-camera" /><span>{pad(i + 1)}</span></span>
                    )}
                  </div>
                  <figcaption className="pb-shot__cap">
                    <span className="pb-shot__no">{pad(i + 1)}</span>
                    <p className="pb-shot__text">{caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {show('essentials') && (
          <section className="pb-section">
            <div className="pb-wrap">
              <div className="pb-label" data-reveal>
                <span className="pb-label__no">05</span>
                <span className="pb-label__text">{t('Details')}</span>
              </div>
              <div className="pb-notes" data-stagger="60">
                {content.essentials.map((note) => (
                  <div className="pb-note" key={note.title} data-reveal>
                    <span className="pb-note__k">{note.title}</span>
                    <span className="pb-note__v">{note.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Calendar, forecast and live stream — the practical strip. */}
        <section className="pb-section" style={{ paddingTop: 0 }}>
          <div className="pb-wrap">
            <div data-reveal>
              {show('wishes') && <WishesWall wishes={wishes} />}
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            </div>
          </div>
        </section>


        <section className="pb-section" id="rsvp">
          <div className="pb-wrap">
            <div className="pb-label" data-reveal>
              <span className="pb-label__no">06</span>
              <span className="pb-label__text">{t('RSVP')}</span>
            </div>
            <div data-reveal>
              <RsvpForm
                block="pb-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                submitLabel="Send"
              />
            </div>
          </div>
        </section>

        <footer className="pb-footer">
          <div className="pb-wrap">
            <p className="pb-footer__msg" data-reveal>
              {content.closing ?? 'Thank you,'}<br />{content.a} &amp; {content.b}
            </p>
            <div className="pb-footer__row" data-reveal>
              <span>{content.stamp}</span>
              <span>{content.city}</span>
              <span>Peacock Blue — <Link href="/">VideoGiri</Link></span>
            </div>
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
