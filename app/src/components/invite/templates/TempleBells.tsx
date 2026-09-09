'use client';

import Link from 'next/link';
import { Rozha_One, Jost } from 'next/font/google';
import { Icon } from '@/components/Icons';
import { useState } from 'react';
import { useGate } from '../shared/useGate';
import { useCountdown } from '../shared/useCountdown';
import { useReveal } from '../shared/useReveal';
import { mapsUrl } from '../shared/mapsUrl';
import { RsvpForm } from '../shared/RsvpForm';
import { Chrome } from '../shared/Chrome';
import { GuestExtras } from '../shared/GuestExtras';
import { WishesWall } from '../shared/WishesWall';
import { ScratchReveal } from '../shared/ScratchReveal';
import { Thoranam, KolamCorner } from '../shared/Ornaments';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/temple-bells.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const display = Rozha_One({ weight: '400', subsets: ['latin', 'devanagari'], variable: '--font-display-tb' });
const body = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-body-tb' });

export function TempleBells({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  // The muhurtham block prints the full date, so it has to wait for the
  // scratch — otherwise it gives away what the foil is hiding.
  const [dateShown, setDateShown] = useState(false);
  const cd = useCountdown(content.iso);
  useReveal(open);

  // This design leads with the auspicious hour, so surface it separately.
  const muhurtham = content.events.find((e) => /muhurtham|shaadi|ceremony|wedding/i.test(e.name));

  const shareText = encodeURIComponent(
    `${content.a} & ${content.b} are getting married on ${content.human}. Here is their invitation: ${shareUrl}`,
  );

  return (
    <div className={`tpl tb ${display.variable} ${body.variable}`} data-open={open}>
      {/* ---------------- Gate: temple doors ---------------- */}
      <div className="tb-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="tb-door tb-door--l" />
        <div className="tb-door tb-door--r" />

        <div className="tb-bells" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span className="tb-bell" key={i} style={{ ['--i' as string]: i }}>
              <Icon name="i-bell" />
            </span>
          ))}
        </div>

        <div className="tb-gate__inner">
          {content.blessing && <p className="tb-gate__om">{content.blessing}</p>}
          <p className="tb-gate__names">{content.a} &amp; {content.b}</p>
          <button type="button" className="tb-open" onClick={openGate}>
            {t('Ring the bells')}
          </button>
        </div>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Jasmine and brass light. */}
        {open && <Ambient kind="petal" count={14} />}

        <Thoranam className="tb-thoranam tb-thoranam--top" />

        {/* The countdown guard covers the countdown alone. It used to wrap this
            whole section, so switching the countdown off took the couple's
            names, the muhurtham and both buttons down with it. */}
        <section className="tb-section tb-hero">
            <div className="tb-wrap">
              {content.blessing && <p className="tb-hero__om" data-reveal>{content.blessing}</p>}
              {content.blessingNote && <p className="tb-hero__note" data-reveal>{content.blessingNote}</p>}
              <h1 className="tb-hero__names" data-reveal style={{ ['--delay' as string]: '90ms' }}>
                {content.a}<span className="tb-hero__amp">&amp;</span>{content.b}
              </h1>
              <p className="tb-hero__label" data-reveal style={{ ['--delay' as string]: '170ms' }}>
                {content.tagline ?? 'Seek your blessings'}
              </p>
              <div className="tb-hero__meta" data-reveal style={{ ['--delay' as string]: '240ms' }}>
                <ScratchReveal
                  block="tb-scratch"
                  label="Scratch for the muhurtham"
                  foil={['#E0A02B', '#FFD48A', '#7A4A08']}
                  onReveal={() => setDateShown(true)}
                >
                  <strong>{content.human}</strong>
                </ScratchReveal>
                <span>{content.venue} · {content.city}</span>
              </div>

              {muhurtham && dateShown && (
                <div className="tb-muhurtham tb-muhurtham--in">
                  <p className="tb-muhurtham__k">{t('Muhurtham')}</p>
                  <p className="tb-muhurtham__v">{muhurtham.when}</p>
                  <p style={{ color: 'var(--dim)', fontSize: '0.84rem' }}>{muhurtham.venue}</p>
                </div>
              )}

              {show('countdown') && (
                <div className="tb-count" data-reveal style={{ ['--delay' as string]: '380ms' }}>
                  {cd.done ? (
                    <p className="tb-count__done">{t('The hour has come.')}</p>
                  ) : (
                    ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m], [t('Seconds'), cd.s]] as const).map(([l, v]) => (
                      <span className="tb-count__unit" key={l}>
                        <span className="tb-count__n">{v}</span>
                        <span className="tb-count__l">{l}</span>
                      </span>
                    ))
                  )}
                </div>
              )}

              <div className="tb-hero__actions" data-reveal style={{ ['--delay' as string]: '450ms' }}>
                <a className="tb-btn" href="#rsvp">{t('Respond')}</a>
                <a className="tb-btn tb-btn--ghost" href="#events">{t('All ceremonies')}</a>
              </div>
            </div>
          </section>

        <Thoranam className="tb-thoranam" />

        <section className="tb-section" id="events">
          <div className="tb-wrap">
            <div className="tb-head" data-reveal>
              <span className="tb-gopuram" />
              <p className="tb-eyebrow">{t('Four gatherings')}</p>
              <h2 className="tb-title">{t('The ceremonies')}</h2>
            </div>
            <div className="tb-plates" data-stagger="80">
              {content.events.map((ev) => (
                <article className="tb-plate" key={ev.name} data-reveal>
                  <span className="tb-plate__icon"><Icon name={ev.icon} /></span>
                  <h3 className="tb-plate__name">{ev.name}</h3>
                  <p className="tb-plate__when">{ev.when}</p>
                  <p className="tb-plate__desc">{ev.desc}</p>
                  <p className="tb-plate__where"><Icon name="i-map" />{ev.venue}</p>
                  <a className="tb-btn tb-btn--ghost tb-btn--sm"
                     href={mapsUrl(`${ev.venue} ${content.maps}`)}
                     target="_blank" rel="noopener noreferrer">{t('Directions')}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {show('story') && (
          <section className="tb-section">
            <div className="tb-wrap--tight">
              <div className="tb-head" data-reveal>
                <span className="tb-gopuram" />
                <p className="tb-eyebrow">{t('How it began')}</p>
              </div>
              <div className="tb-story">
                <p data-reveal>{content.story}</p>
                <p className="tb-story__tag" data-reveal>{content.hashtag}</p>
              </div>
            </div>
          </section>
        )}

        {show('gallery') && (
          <section className="tb-section">
            <div className="tb-wrap">
              <div className="tb-head" data-reveal>
                <span className="tb-gopuram" />
                <p className="tb-eyebrow">{t('Photographs')}</p>
                <h2 className="tb-title">{t('Moments')}</h2>
              </div>
              <div className="tb-gallery" data-stagger="70">
                {content.gallery.map((caption, i) => (
                  <figure className="tb-medal" key={caption} data-reveal>
                    <span className="tb-medal__ring">
                      {content.photos?.[i] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                      ) : (
                        <span className="tb-medal__ph"><Icon name="i-camera" /><span>{i + 1}</span></span>
                      )}
                    </span>
                    <figcaption className="tb-medal__cap">{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {show('essentials') && (
          <section className="tb-section">
            <div className="tb-wrap">
              <div className="tb-head" data-reveal>
                <span className="tb-gopuram" />
                <p className="tb-eyebrow">{t('For our guests')}</p>
                <h2 className="tb-title">{t('Good to know')}</h2>
              </div>
              <div className="tb-notes" data-stagger="60">
                {content.essentials.map((note) => (
                  <article className="tb-note" key={note.title} data-reveal>
                    <span className="tb-note__icon"><Icon name={note.icon} /></span>
                    <h3>{note.title}</h3>
                    <p>{note.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Calendar, forecast and live stream — the practical strip. */}
        <section className="tb-section" style={{ paddingTop: 0 }}>
          <div className="tb-wrap">
            <div data-reveal>
              {show('wishes') && <WishesWall wishes={wishes} />}
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            </div>
          </div>
        </section>


        <section className="tb-section" id="rsvp">
          <div className="tb-wrap--tight">
            <div className="tb-head" data-reveal>
              <span className="tb-gopuram" />
              <p className="tb-eyebrow">{t('Kindly respond')}</p>
              <h2 className="tb-title">{t('Will you be there?')}</h2>
            </div>
            <div className="tb-panel" data-reveal>
              <KolamCorner className="tb-kolam tb-kolam--tl" />
              <KolamCorner className="tb-kolam tb-kolam--tr" />
              <KolamCorner className="tb-kolam tb-kolam--bl" />
              <KolamCorner className="tb-kolam tb-kolam--br" />
              <RsvpForm
                block="tb-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                submitLabel="Send"
              />
            </div>
          </div>
        </section>

        <footer className="tb-footer">
          <div className="tb-wrap--tight">
            <p className="tb-footer__msg" data-reveal>
              {content.closing ?? 'With our families’ blessings,'}<br />{content.a} &amp; {content.b}
            </p>
            <p className="tb-footer__sub" data-reveal>{t('Breakfast follows the muhurtham. Do stay.')}</p>
            <p className="tb-footer__date" data-reveal>{content.stamp}</p>
            <p className="tb-footer__by" data-reveal>
              Temple Bells — an invitation by <Link href="/">VideoGiri</Link>.
            </p>
          </div>
        </footer>
      </main>

      <Chrome
          musicUrl={content.musicUrl}
        className="tb-chrome"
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
