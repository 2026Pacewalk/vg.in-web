'use client';

import Link from 'next/link';
import { Amiri, Jost } from 'next/font/google';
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
import { Jaali } from '../shared/Ornaments';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/emerald-nikah.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

// Amiri carries both the Latin display face and the Arabic invocation.
const display = Amiri({
  weight: ['400', '700'], style: ['normal', 'italic'],
  subsets: ['latin', 'arabic'], variable: '--font-display-en',
});
const arabic = Amiri({ weight: ['400'], subsets: ['arabic'], variable: '--font-arabic-en' });
const body = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-body-en' });

export function EmeraldNikah({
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
    <div className={`tpl en ${display.variable} ${arabic.variable} ${body.variable}`} data-open={open}>
      {/* ---------------- Gate: the star ---------------- */}
      <div className="en-gate" data-open={open} aria-hidden={open || undefined}>
        <button type="button" className="en-star" onClick={openGate} aria-label={t('Open the invitation')}>
          <span className="en-star__layer" />
          <span className="en-star__layer" />
          <span className="en-star__layer" />
          <span className="en-star__layer" />
          <span className="en-star__core">
            {content.blessing && <span className="en-star__bismillah">{content.blessing}</span>}
            <span className="en-star__names">{content.a} &amp; {content.b}</span>
            <span className="en-star__hint">{t('Tap to open')}</span>
          </span>
        </button>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Lamplight over the jaali. */}
        {open && <Ambient kind="spark" count={14} />}

        {/* The page opens with the invocation, not a countdown */}
        {content.blessing && (
          <section className="en-invocation">
            <div className="en-wrap--tight">
              <p className="en-invocation__arabic" data-reveal>{content.blessing}</p>
              {content.blessingNote && (
                <p className="en-invocation__note" data-reveal>{content.blessingNote}</p>
              )}
            </div>
          </section>
        )}

        {/* The countdown guard covers the countdown alone. It used to wrap this
            whole section, so switching the countdown off took the couple's
            names, the date and both buttons down with it. */}
        <section className="en-section" style={{ paddingTop: 0 }}>
            <div className="en-wrap--tight">
              <div className="en-arch en-hero" data-reveal>
                <Jaali className="en-jaali" />
                <p className="en-hero__label">{content.tagline ?? t('Together with their families')}</p>
                <h1 className="en-hero__names">
                  {content.a}<span className="en-hero__amp">&amp;</span>{content.b}
                </h1>
                <div className="en-hero__meta">
                  <ScratchReveal block="en-scratch" foil={['#C8A15A', '#E8D09A', '#6E5A1E']}>
                    <strong>{content.human}</strong>
                  </ScratchReveal>
                  <span>{content.venue} · {content.city}</span>
                </div>
                {show('countdown') && (
                  <div className="en-count">
                    {cd.done ? (
                      <p className="en-count__done">{t('Alhamdulillah — today is the day.')}</p>
                    ) : (
                      ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m]] as const).map(([l, v]) => (
                        <span className="en-count__unit" key={l}>
                          <span className="en-count__n">{v}</span>
                          <span className="en-count__l">{l}</span>
                        </span>
                      ))
                    )}
                  </div>
                )}
                <div className="en-hero__actions">
                  <a className="en-btn en-btn--solid" href="#rsvp">{t('Respond')}</a>
                  <a className="en-btn" href="#events">{t('The ceremonies')}</a>
                </div>
              </div>
            </div>
          </section>

        {content.hosts && content.hosts.length > 0 && (
          <section className="en-section" style={{ paddingTop: 0 }}>
            <div className="en-wrap--tight">
              <div className="en-head" data-reveal>
                <p className="en-eyebrow">{t('With the blessings of')}</p>
              </div>
              <div className="en-hosts" data-stagger="80">
                {content.hosts.map((h) => (
                  <div key={h.side} data-reveal>
                    <p className="en-host__side">{h.side}</p>
                    <p className="en-host__names">{h.names}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="en-section" id="events">
          <div className="en-wrap">
            <div className="en-head" data-reveal>
              <p className="en-eyebrow">{t('Three gatherings')}</p>
              <h2 className="en-title">{t('The ceremonies')}</h2>
            </div>
            <div className="en-events" data-stagger="90">
              {content.events.map((ev) => (
                <article className="en-event" key={ev.name} data-reveal>
                  <span className="en-event__icon"><Icon name={ev.icon} /></span>
                  <h3 className="en-event__name">{ev.name}</h3>
                  <p className="en-event__when">{ev.when}</p>
                  <p className="en-event__desc">{ev.desc}</p>
                  <p className="en-event__where"><Icon name="i-map" />{ev.venue}</p>
                  <a className="en-btn en-btn--sm" href={mapsUrl(`${ev.venue} ${content.maps}`)}
                     target="_blank" rel="noopener noreferrer">{t('Directions')}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {show('story') && (
          <section className="en-section">
            <div className="en-wrap--tight">
              <div className="en-arch en-story" data-reveal>
                <Jaali className="en-jaali" />
                <p className="en-eyebrow" style={{ marginBottom: '1rem' }}>{t('In their words')}</p>
                <p>{content.story}</p>
                <p className="en-story__tag">{content.hashtag}</p>
              </div>
            </div>
          </section>
        )}

        {show('gallery') && (
          <section className="en-section">
            <div className="en-wrap">
              <div className="en-head" data-reveal>
                <p className="en-eyebrow">{t('A few moments')}</p>
                <h2 className="en-title">{t('Photographs')}</h2>
              </div>
              <div className="en-gallery" data-stagger="70">
                {content.gallery.map((caption, i) => (
                  <figure className="en-frame" key={caption} data-reveal>
                    {content.photos?.[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="en-frame__ph"><Icon name="i-camera" /><span>{i + 1}</span></span>
                    )}
                    <figcaption className="en-frame__cap">{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {show('essentials') && (
          <section className="en-section">
            <div className="en-wrap--tight">
              <div className="en-head" data-reveal>
                <p className="en-eyebrow">{t('For our guests')}</p>
                <h2 className="en-title">{t('Good to know')}</h2>
              </div>
              <div className="en-notes" data-stagger="70">
                {content.essentials.map((note) => (
                  <article className="en-note" key={note.title} data-reveal>
                    <span className="en-note__icon"><Icon name={note.icon} /></span>
                    <div>
                      <h3>{note.title}</h3>
                      <p>{note.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Calendar, forecast and live stream — the practical strip. */}
        <section className="en-section" style={{ paddingTop: 0 }}>
          <div className="en-wrap">
            <div data-reveal>
              {show('wishes') && <WishesWall wishes={wishes} />}
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            </div>
          </div>
        </section>


        <section className="en-section" id="rsvp">
          <div className="en-wrap--tight">
            <div className="en-arch" data-reveal>
              <Jaali className="en-jaali" />
              <div className="en-head">
                <p className="en-eyebrow">{t('Kindly respond')}</p>
                <h2 className="en-title">{t('Will you join us?')}</h2>
              </div>
              <RsvpForm
                block="en-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                submitLabel="Send"
              />
            </div>
          </div>
        </section>

        <footer className="en-footer">
          <div className="en-wrap--tight">
            <p className="en-footer__msg" data-reveal>
              {content.closing ?? 'With gratitude,'}<br />{content.a} &amp; {content.b}
            </p>
            <p className="en-footer__sub" data-reveal>{t('Your duaas mean everything to us.')}</p>
            <p className="en-footer__date" data-reveal>{content.stamp}</p>
            <p className="en-footer__by" data-reveal>
              Emerald Nikah — an invitation by <Link href="/">VideoGiri</Link>.
            </p>
          </div>
        </footer>
      </main>

      <Chrome
          musicUrl={content.musicUrl}
        className="en-chrome"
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
