'use client';

import Link from 'next/link';
import { Cormorant_Garamond, Mukta } from 'next/font/google';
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
import { Phulkari, CornerFlourish } from '../shared/Ornaments';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/anand-karaj.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const display = Cormorant_Garamond({
  weight: ['400', '500', '600'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-display-ak',
});
const body = Mukta({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-body-ak' });

export function AnandKaraj({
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
    <div className={`tpl ak ${display.variable} ${body.variable}`} data-open={open}>
      {/* ---------------- Gate: the phulkari ---------------- */}
      <div className="ak-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="ak-cloth ak-cloth--l" />
        <div className="ak-cloth ak-cloth--r" />

        <div className="ak-gate__inner">
          {content.blessing && <p className="ak-ik">{content.blessing}</p>}
          {content.blessingNote && <p className="ak-gate__note">{content.blessingNote}</p>}
          <p className="ak-gate__names">{content.a} &amp; {content.b}</p>
          <button type="button" className="ak-open" onClick={openGate}>
            {t('Open the invitation')}
          </button>
        </div>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Marigold petals. */}
        {open && <Ambient kind="petal" count={14} />}

        {/* The countdown guard covers the countdown alone. It used to wrap this
            whole section, so switching the countdown off took the couple's
            names, the date and both buttons down with it. */}
        <section className="ak-section ak-hero">
            <div className="ak-wrap">
              {content.blessing && <p className="ak-hero__ik" data-reveal>{content.blessing}</p>}
              {content.blessingNote && <p className="ak-hero__note" data-reveal>{content.blessingNote}</p>}
              <h1 className="ak-hero__names" data-reveal style={{ ['--delay' as string]: '90ms' }}>
                {content.a}<span className="ak-hero__amp">{t('and')}</span>{content.b}
              </h1>
              <p className="ak-hero__label" data-reveal style={{ ['--delay' as string]: '170ms' }}>
                {content.tagline ?? 'Seek your blessings'}
              </p>
              <div className="ak-hero__meta" data-reveal style={{ ['--delay' as string]: '240ms' }}>
                <ScratchReveal block="ak-scratch" foil={['#D08A3A', '#FFE0B8', '#8F400A']}>
                  <strong>{content.human}</strong>
                </ScratchReveal>
                <span>{content.venue} · {content.city}</span>
              </div>
              {show('countdown') && (
                <div className="ak-count" data-reveal style={{ ['--delay' as string]: '310ms' }}>
                  {cd.done ? (
                    <p className="ak-count__done">{t('Today, by His grace.')}</p>
                  ) : (
                    ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m]] as const).map(([l, v]) => (
                      <span className="ak-count__unit" key={l}>
                        <span className="ak-count__n">{v}</span>
                        <span className="ak-count__l">{l}</span>
                      </span>
                    ))
                  )}
                </div>
              )}
              <div className="ak-hero__actions" data-reveal style={{ ['--delay' as string]: '380ms' }}>
                <a className="ak-btn" href="#rsvp">{t('Let us know')}</a>
                <a className="ak-btn ak-btn--ghost" href="#days">{t('The itinerary')}</a>
              </div>
            </div>
          </section>

        <Phulkari className="ak-phulkari" />

        {content.hosts && content.hosts.length > 0 && (
          <section className="ak-section">
            <div className="ak-wrap">
              <div className="ak-head" data-reveal>
                <p className="ak-eyebrow">{t('With the blessings of')}</p>
              </div>
              <div className="ak-hosts" data-stagger="80">
                {content.hosts.map((h) => (
                  <div key={h.side} data-reveal>
                    <p className="ak-host__side">{h.side}</p>
                    <p className="ak-host__names">{h.names}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="ak-section" id="days" style={{ background: 'var(--bg-2)' }}>
          <div className="ak-wrap">
            <div className="ak-head" data-reveal>
              <p className="ak-eyebrow">{t('Five days')}</p>
              <h2 className="ak-title">{t('The itinerary')}</h2>
            </div>
            <div className="ak-itinerary" data-stagger="70">
              {content.events.map((ev) => (
                <article className="ak-item" key={ev.name} data-reveal>
                  <p className="ak-item__when">{ev.when}</p>
                  <div>
                    <h3 className="ak-item__name">{ev.name}</h3>
                    <p className="ak-item__desc">{ev.desc}</p>
                    <p className="ak-item__where"><Icon name="i-map" />{ev.venue}</p>
                  </div>
                  <a className="ak-btn ak-btn--ghost ak-btn--sm ak-item__map"
                     href={mapsUrl(`${ev.venue} ${content.maps}`)}
                     target="_blank" rel="noopener noreferrer">{t('Map')}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {show('story') && (
          <section className="ak-section">
            <div className="ak-wrap">
              <div className="ak-head" data-reveal>
                <p className="ak-eyebrow">{t('How it began')}</p>
              </div>
              <div className="ak-story">
                <p data-reveal>{content.story}</p>
                <p className="ak-story__tag" data-reveal>{content.hashtag}</p>
              </div>
            </div>
          </section>
        )}

        <Phulkari className="ak-phulkari" />

        {show('gallery') && (
          <section className="ak-section">
            <div className="ak-wrap">
              <div className="ak-head" data-reveal>
                <p className="ak-eyebrow">{t('Photographs')}</p>
                <h2 className="ak-title">{t('Along the way')}</h2>
              </div>
              <div className="ak-gallery" data-stagger="70">
                {content.gallery.map((caption, i) => (
                  <figure className="ak-photo" key={caption} data-reveal>
                    {content.photos?.[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="ak-photo__ph"><Icon name="i-camera" /><span>{i + 1}</span></span>
                    )}
                    <figcaption className="ak-photo__cap">{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {show('essentials') && (
          <section className="ak-section" style={{ background: 'var(--bg-2)' }}>
            <div className="ak-wrap">
              <div className="ak-head" data-reveal>
                <p className="ak-eyebrow">{t('For our guests')}</p>
                <h2 className="ak-title">{t('A few things to know')}</h2>
              </div>
              <div className="ak-notes" data-stagger="70">
                {content.essentials.map((note) => (
                  <div className="ak-note" key={note.title} data-reveal>
                    <p className="ak-note__k">{note.title}</p>
                    <p className="ak-note__v">{note.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Calendar, forecast and live stream — the practical strip. */}
        <section className="ak-section" style={{ paddingTop: 0 }}>
          <div className="ak-wrap">
            <div data-reveal>
              {show('wishes') && <WishesWall wishes={wishes} />}
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            </div>
          </div>
        </section>


        <section className="ak-section" id="rsvp">
          <div className="ak-wrap">
            <div className="ak-head" data-reveal>
              <p className="ak-eyebrow">{t('Kindly respond')}</p>
              <h2 className="ak-title">{t('Will you join us?')}</h2>
            </div>
            <div className="ak-panel" data-reveal>
              <CornerFlourish className="ak-corner ak-corner--tl" />
              <CornerFlourish className="ak-corner ak-corner--br" />
              <RsvpForm
                block="ak-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                submitLabel="Send"
              />
            </div>
          </div>
        </section>

        <Phulkari className="ak-phulkari" />

        <footer className="ak-footer">
          <div className="ak-wrap">
            <p className="ak-footer__msg" data-reveal>
              {content.closing ?? 'In gratitude,'}<br />{content.a} &amp; {content.b}
            </p>
            <p className="ak-footer__sub" data-reveal>{t('Langar is served after the Anand Karaj.')}</p>
            <p className="ak-footer__date" data-reveal>{content.stamp}</p>
            <p className="ak-footer__by" data-reveal>
              Anand Karaj — an invitation by <Link href="/">VideoGiri</Link>.
            </p>
          </div>
        </footer>
      </main>

      <Chrome
          musicUrl={content.musicUrl}
        className="ak-chrome"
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
