'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Playfair_Display, Jost } from 'next/font/google';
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
import { MarigoldString } from '../shared/Ornaments';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import '@/styles/templates/grand-celebration.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const display = Playfair_Display({
  weight: ['400', '500', '600'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-display-gc',
});
const body = Jost({ weight: ['300', '400', '500'], subsets: ['latin'], variable: '--font-body-gc' });

/** Garland droop — deeper towards the middle of the string. */
const SAG = [0, 6, 12, 17, 21, 23, 24, 23, 21, 17, 12, 6, 0];

export function GrandCelebration({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  const cd = useCountdown(content.iso);
  useReveal(open);

  // Group ceremonies by day; fall back to a single "All" tab if none are tagged.
  const days = useMemo(() => {
    const seen: string[] = [];
    content.events.forEach((e) => {
      const d = e.day ?? 'All';
      if (!seen.includes(d)) seen.push(d);
    });
    return seen;
  }, [content.events]);

  const [activeDay, setActiveDay] = useState(days[0]);
  const shown = content.events.filter((e) => (e.day ?? 'All') === activeDay);

  const shareText = encodeURIComponent(
    `${content.a} & ${content.b} are getting married on ${content.human}. Here is their invitation: ${shareUrl}`,
  );

  let n = 0;
  const no = () => String(++n).padStart(2, '0');

  return (
    <div className={`tpl gc ${display.variable} ${body.variable}`} data-open={open}>
      {/* ---------------- Gate: the garland ---------------- */}
      <div className="gc-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="gc-garland" aria-hidden="true">
          {SAG.map((sag, i) => (
            <span key={i} className="gc-marigold" style={{ ['--sag' as string]: `${sag}px` }} />
          ))}
        </div>

        <div className="gc-gate__inner">
          <p className="gc-gate__label">{t('Five days of celebration')}</p>
          <p className="gc-gate__names">
            {content.a}<span>{t('and')}</span>{content.b}
          </p>
          <button type="button" className="gc-open" onClick={openGate}>
            {t('Lift the garland')}
          </button>
        </div>
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Marigold petals over the celebration. */}
        {open && <Ambient kind="petal" count={15} />}

        <section className="gc-section gc-hero" data-parallax>
          <div className="gc-wrap">
            <p className="gc-hero__label" data-reveal>{content.tagline ?? t('Together with their families')}</p>
            <h1 className="gc-hero__names" data-reveal style={{ ['--delay' as string]: '90ms' }}>
              {content.a}<span className="gc-hero__amp">{t('and')}</span>{content.b}
            </h1>
            <div className="gc-hero__meta" data-reveal style={{ ['--delay' as string]: '180ms' }}>
              <ScratchReveal block="gc-scratch" foil={['#E0842B', '#FFD9A8', '#9A5210']}>
                <strong>{content.human}</strong>
              </ScratchReveal>
              <span>{content.venue} · {content.city}</span>
            </div>
            <div className="gc-hero__actions" data-reveal style={{ ['--delay' as string]: '260ms' }}>
              <a className="gc-btn" href="#rsvp">{t('RSVP')}</a>
              <a className="gc-btn gc-btn--ghost" href="#schedule">{t('The schedule')}</a>
            </div>
          </div>
        </section>

        {show('countdown') && (
          <section className="gc-section" style={{ paddingBlock: 0 }}>
            <div className="gc-wrap">
              <div className="gc-count" data-reveal>
                {cd.done ? (
                  <p className="gc-count__done">{t('Today is the day. Come as you are.')}</p>
                ) : (
                  ([[t('Days'), cd.d], [t('Hours'), cd.h], [t('Minutes'), cd.m], [t('Seconds'), cd.s]] as const).map(([l, v]) => (
                    <div className="gc-count__unit" key={l}>
                      <span className="gc-count__n">{v}</span>
                      <span className="gc-count__l">{l}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}

        {/* Schedule with day tabs */}
        <section className="gc-section" id="schedule" data-parallax>
          <div className="gc-wrap">
            <div className="gc-head" data-reveal>
              <span className="gc-head__no">{no()} —</span>
              <h2 className="gc-head__title">{t('The schedule')}</h2>
              <p className="gc-head__note">
                {t('Five days, six ceremonies. Come to what you can — nobody is counting.')}
              </p>
            </div>

            {days.length > 1 && (
              <div className="gc-tabs" data-reveal role="tablist">
                {days.map((d) => (
                  <button
                    key={d}
                    className="gc-tab"
                    aria-pressed={activeDay === d}
                    onClick={() => setActiveDay(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}

            <div className="gc-days">
              {shown.map((ev) => (
                <article className="gc-day" key={ev.name}>
                  <p className="gc-day__time">{ev.when}</p>
                  <div>
                    <h3 className="gc-day__name">{ev.name}</h3>
                    <p className="gc-day__desc">{ev.desc}</p>
                    <p className="gc-day__where"><Icon name="i-map" />{ev.venue}</p>
                  </div>
                  <a className="gc-btn gc-btn--ghost gc-btn--sm gc-day__map"
                     href={mapsUrl(`${ev.venue} ${content.maps}`)}
                     target="_blank" rel="noopener noreferrer">{t('Map')}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Hosts */}
        {content.hosts && content.hosts.length > 0 && (
          <section className="gc-section gc-section--alt" data-parallax>
            <div className="gc-wrap">
              <div className="gc-head" data-reveal>
                <span className="gc-head__no">{no()} —</span>
                <h2 className="gc-head__title">{t('With the blessings of')}</h2>
              </div>
              <div className="gc-hosts" data-stagger="80">
                {content.hosts.map((h) => (
                  <div className="gc-host" key={h.side} data-reveal>
                    <p className="gc-host__side">{h.side}</p>
                    <p className="gc-host__names">{h.names}</p>
                    {h.note && <p className="gc-host__note">{h.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Story */}
        {show('story') && (
          <section className="gc-section">
            <div className="gc-wrap">
              <div className="gc-head" data-reveal>
                <span className="gc-head__no">{no()} —</span>
                <h2 className="gc-head__title">{t('How it happened')}</h2>
              </div>
              <div className="gc-story" data-reveal>
                <p>{content.story}</p>
                <p className="gc-story__tag">{content.hashtag}</p>
              </div>
            </div>
          </section>
        )}

        {/* Gallery */}
        {show('gallery') && (
          <section className="gc-section gc-section--alt" data-parallax>
            <div className="gc-wrap">
              <div className="gc-head" data-reveal>
                <span className="gc-head__no">{no()} —</span>
                <h2 className="gc-head__title">{t('The photographs')}</h2>
              </div>
              <div className="gc-gallery" data-stagger="60">
                {content.gallery.map((caption, i) => (
                  <figure className="gc-shot" key={caption} data-reveal>
                    {content.photos?.[i] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="gc-shot__ph"><Icon name="i-camera" /><span>{i + 1}</span></span>
                    )}
                    <figcaption className="gc-shot__cap">{caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Registry */}
        {show('registry') && content.registry && content.registry.length > 0 && (
            <section className="gc-section">
              <div className="gc-wrap">
                <div className="gc-head" data-reveal>
                  <span className="gc-head__no">{no()} —</span>
                  <h2 className="gc-head__title">{t('If you insist on a gift')}</h2>
                  <p className="gc-head__note">
                    {t('Truly, there is no obligation. But people keep asking, so here it is.')}
                  </p>
                </div>
                <div className="gc-registry" data-stagger="70">
                  {content.registry.map((r) => (
                    <div className="gc-reg" key={r.label} data-reveal>
                      <p className="gc-reg__label">{r.label}</p>
                      <p className="gc-reg__detail">{r.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
        )}

        {/* Notes + travel desk */}
        {show('essentials') && (
          <section className="gc-section gc-section--alt" data-parallax>
            <div className="gc-wrap">
              <div className="gc-head" data-reveal>
                <span className="gc-head__no">{no()} —</span>
                <h2 className="gc-head__title">{t('Everything else')}</h2>
              </div>
              <div className="gc-notes" data-stagger="60">
                {content.essentials.map((note) => (
                  <article className="gc-note" key={note.title} data-reveal>
                    <span className="gc-note__icon"><Icon name={note.icon} /></span>
                    <h3>{note.title}</h3>
                    <p>{note.text}</p>
                  </article>
                ))}
              </div>
              {content.travelNote && (
                <p className="gc-travel" data-reveal>
                  <strong style={{ color: 'var(--marigold)' }}>{t('Travel desk —')} </strong>
                  {content.travelNote}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Calendar, forecast and live stream — the practical strip. */}
        <section className="gc-section" style={{ paddingTop: 0 }}>
          <div className="gc-wrap">
            <div data-reveal>
              {show('wishes') && <WishesWall wishes={wishes} />}
              <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} hideTravel />
            </div>
          </div>
        </section>


        <section className="gc-section" id="rsvp" data-parallax>
          <div className="gc-wrap--tight">
            <div className="gc-head" data-reveal>
              <span className="gc-head__no">{no()} —</span>
              <h2 className="gc-head__title">{t('Tell us you are coming')}</h2>
            </div>
            <MarigoldString className="gc-marigold-string" />
            <div className="gc-panel" data-reveal>
              <RsvpForm
                block="gc-rsvp"
                invitationId={invitationId}
                groupId={groupId}
                events={content.events}
                deadline={content.deadline}
                submitLabel="Count us in"
              />
            </div>
          </div>
        </section>

        <footer className="gc-footer" data-parallax>
          <div className="gc-wrap--tight">
            <p className="gc-footer__msg" data-reveal>
              {content.closing ?? 'See you there,'}<br />{content.a} &amp; {content.b}
            </p>
            <p className="gc-footer__sub" data-reveal>{t('Bring your appetite and your dancing shoes.')}</p>
            <p className="gc-footer__date" data-reveal>{content.stamp}</p>
            <p className="gc-footer__by" data-reveal>
              Grand Celebration — an invitation by <Link href="/">VideoGiri</Link>.
            </p>
          </div>
        </footer>
      </main>

      <Chrome
          musicUrl={content.musicUrl}
        className="gc-chrome"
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
