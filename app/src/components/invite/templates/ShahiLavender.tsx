'use client';
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { Great_Vibes, Cormorant_Garamond } from 'next/font/google';
import { Icon } from '@/components/Icons';
import { useGate } from '../shared/useGate';
import { useReveal } from '../shared/useReveal';
import { RsvpForm } from '../shared/RsvpForm';
import { Chrome } from '../shared/Chrome';
import { GuestExtras } from '../shared/GuestExtras';
import { WishesWall } from '../shared/WishesWall';
import { Ambient } from '../shared/Ambient';
import type { TemplateProps } from '../shared/TemplateProps';
import type { Host } from '@/lib/types';
import '@/styles/templates/shahi-lavender.css';
import { useT } from '../shared/LangContext';
import { useSections } from '../shared/useSections';

const script = Great_Vibes({ weight: '400', subsets: ['latin'], variable: '--font-script-sl' });
const serif = Cormorant_Garamond({
  weight: ['400', '500', '600', '700'], style: ['normal', 'italic'],
  subsets: ['latin'], variable: '--font-serif-sl',
});

/** Artwork for this design lives in one folder. */
const P = '/photos/shahi-lavender';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * The heart card sets the date as three separate lines. They are read straight
 * out of the ISO string rather than through Intl: Intl's time formatting uses a
 * narrow no-break space in "10:30 AM" on some engines and a plain space on
 * others, and a server render that disagrees with the browser's is a hydration
 * error on every invitation.
 */
function whenParts(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m;
  const hour = Number(h);
  const weekday = DAYS[new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d))).getUTCDay()];
  return {
    date: `${MONTHS[Number(mo) - 1]} ${Number(d)}, ${y}`,
    weekday,
    time: `${hour % 12 || 12}:${mi} ${hour < 12 ? 'AM' : 'PM'}`,
  };
}

/**
 * A hairline either side of a small heart — the design's divider. It draws
 * outward from the heart as it scrolls in; `still` is for the gate, which is
 * on screen before the reveal observer starts.
 */
function Rule({ light, still }: { light?: boolean; still?: boolean }) {
  return (
    <span
      className={`sl-rule${light ? ' sl-rule--light' : ''}`}
      aria-hidden="true"
      data-reveal={still ? undefined : 'draw'}
    >
      <i>♥</i>
    </span>
  );
}

/** Two laurel sprays meeting at a heart. */
function Sprig({ className = 'sl-sprig' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 32" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M8 25c14-2 28-8 40-14" />
        <path d="M112 25c-14-2-28-8-40-14" />
      </g>
      <g fill="currentColor">
        <ellipse cx="22" cy="18" rx="5" ry="2.2" transform="rotate(-25 22 18)" />
        <ellipse cx="34" cy="13" rx="5" ry="2.2" transform="rotate(-30 34 13)" />
        <ellipse cx="17" cy="25" rx="4.5" ry="2" transform="rotate(10 17 25)" />
        <ellipse cx="98" cy="18" rx="5" ry="2.2" transform="rotate(25 98 18)" />
        <ellipse cx="86" cy="13" rx="5" ry="2.2" transform="rotate(30 86 13)" />
        <ellipse cx="103" cy="25" rx="4.5" ry="2" transform="rotate(-10 103 25)" />
        <path d="M60 23c-6-4-9-7-9-10a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-3 6-9 10z" />
      </g>
    </svg>
  );
}

/** "Son of Mr. & Mrs. Malhotra", then the qualifications a card lists line by line. */
function HostLine({ h }: { h: Host }) {
  return (
    <p className="sl-hero__host" data-reveal>
      <span>{h.side} {h.names}</span>
      {h.note?.split(' · ').map((line) => <span key={line}>{line}</span>)}
    </p>
  );
}

export function ShahiLavender({
  content, invitationId, groupId, shareUrl, backHref, backLabel, previewLabel,
  inviteSlug, previewSlug, wishes = [],
}: TemplateProps) {
  const show = useSections(content);
  const t = useT();
  const { open, openGate, musicOn, toggleMusic, audioRef } = useGate();
  useReveal(open);

  const when = whenParts(content.iso);
  const [groom, bride] = content.hosts ?? [];
  const paragraphs = content.story.split(/\n\s*\n/).filter(Boolean);

  // The same calendar file GuestExtras offers, reached from the heart card.
  const icsHref = inviteSlug
    ? `/api/ics?invite=${encodeURIComponent(inviteSlug)}`
    : previewSlug
      ? `/api/ics?preview=${encodeURIComponent(previewSlug)}`
      : null;

  const shareText = encodeURIComponent(
    `${content.a} & ${content.b} are getting married on ${content.human}. Here is their invitation: ${shareUrl}`,
  );

  return (
    <div className={`tpl sl ${script.variable} ${serif.variable}`} data-open={open}>
      {/* ---------------- Gate: the palace doors ---------------- */}
      <div className="sl-gate" data-open={open} aria-hidden={open || undefined}>
        <div className="sl-door sl-door--l"><span className="sl-door__plate" /></div>
        <div className="sl-door sl-door--r"><span className="sl-door__plate" /></div>

        <img className="sl-deco sl-deco--gate-tl" src={`${P}/spray-a.webp`} alt="" />
        <img className="sl-deco sl-deco--gate-tr" src={`${P}/spray-a.webp`} alt="" />
        <img className="sl-deco sl-deco--gate-bl" src={`${P}/urn-small-l.webp`} alt="" />
        <img className="sl-deco sl-deco--gate-br" src={`${P}/urn-small-r.webp`} alt="" />

        <div className="sl-gate__stage">
          <Sprig />
          <p className="sl-gate__lead">{t('Together with their families')}</p>
          <Rule still />
          <p className="sl-gate__names">{content.a} &amp; {content.b}</p>
          <Sprig className="sl-sprig sl-sprig--wide" />
          <button type="button" className="sl-pill" onClick={openGate}>{t('Tap to open')}</button>
          <span className="sl-dot" aria-hidden="true">♥</span>
        </div>

        <Ambient kind="petal" count={14} className="amb--in-gate" />
      </div>

      {/* ---------------- Invitation ---------------- */}
      <main aria-hidden={!open || undefined}>
        {previewLabel && <p className="tpl-ribbon">{previewLabel}</p>}

        {/* Lavender petals drifting over the terrace. */}
        {open && <Ambient kind="petal" count={16} />}

        {/* Hero — the lake between the columns, and both families */}
        <section className="sl-hero" data-parallax>
          <img className="sl-deco sl-deco--hero-tl" src={`${P}/wisteria-b.webp`} alt="" />
          <img className="sl-deco sl-deco--hero-tr" src={`${P}/wisteria-c.webp`} alt="" />
          <img className="sl-deco sl-deco--hero-bl" src={`${P}/urn-l.webp`} alt="" />
          <img className="sl-deco sl-deco--hero-br" src={`${P}/urn-r.webp`} alt="" />

          <div className="sl-hero__inner" data-stagger="160">
            <h1 className="sl-sr">{content.a} and {content.b} are getting married</h1>
            <span className="sl-dot sl-dot--light" aria-hidden="true">♥</span>
            <p className="sl-hero__lead" data-reveal>{content.tagline ?? t('We are getting married')}</p>
            <Rule light />

            <p className="sl-hero__name" data-reveal>{content.a}</p>
            {groom && <HostLine h={groom} />}
            <p className="sl-hero__amp" data-reveal aria-hidden="true">&amp;</p>
            <p className="sl-hero__name" data-reveal>{content.b}</p>
            {bride && <HostLine h={bride} />}
          </div>

          <a className="sl-hero__scroll" href="#us">
            <span className="sl-dot sl-dot--light" aria-hidden="true">♥</span>
            {t('scroll')}
            <span className="sl-hero__chev" aria-hidden="true" />
          </a>
          <img className="sl-hero__rail" src={`${P}/balustrade.webp`} alt="" />
        </section>

        {/* Us — the couple on the terrace */}
        {show('story') && (
          <section className="sl-story" id="us" data-parallax>
            <img className="sl-deco sl-deco--story-tl" src={`${P}/wisteria-a.webp`} alt="" loading="lazy" />
            <div className="sl-story__grid">
              <div className="sl-story__art" data-reveal="left">
                <img className="sl-story__couple" src={`${P}/couple.webp`} alt="" loading="lazy" />
                <img className="sl-story__lanterns" src={`${P}/lanterns.webp`} alt="" loading="lazy" />
              </div>
              <div className="sl-story__text" data-stagger="110">
                <h2 className="sl-script" data-reveal>{t('Us')}</h2>
                <Rule />
                {paragraphs.map((p) => (
                  <p className="sl-story__p" data-reveal key={p}>{p}</p>
                ))}
                <Sprig />
                <p className="sl-hashtag" data-reveal>{content.hashtag}</p>
              </div>
            </div>
            <img className="sl-story__ledge" src={`${P}/ledge.webp`} alt="" loading="lazy" />
          </section>
        )}

        {/* Our forever begins — the heart-shaped date card */}
        <section className="sl-paper sl-forever" data-stagger="120">
          <img className="sl-deco sl-deco--paper-tl" src={`${P}/spray-c.webp`} alt="" loading="lazy" />
          <img className="sl-deco sl-deco--paper-br" src={`${P}/spray-b.webp`} alt="" loading="lazy" />

          <h2 className="sl-script" data-reveal>{t('Our forever begins')}</h2>
          <Rule />
          <div className="sl-heart" data-reveal="scale">
            <p className="sl-heart__lead">{t('You’re invited!')}</p>
            {when ? (
              <>
                <p className="sl-heart__date">{when.date}</p>
                <p className="sl-heart__day">{when.weekday}</p>
                <p className="sl-heart__time">{when.time}</p>
              </>
            ) : (
              <p className="sl-heart__date">{content.human}</p>
            )}
            <Sprig className="sl-sprig sl-sprig--sm" />
          </div>

          {icsHref && (
            <a className="sl-pill sl-pill--caps" href={icsHref} data-reveal>
              <Icon name="i-calendar" />{t('Save the date')}
            </a>
          )}
          <p className="sl-couple-line" data-reveal>
            <i aria-hidden="true">♥</i>{content.a} &amp; {content.b}<i aria-hidden="true">♥</i>
          </p>
        </section>

        {/* Moments to remember — four frames */}
        {show('gallery') && (
          <section className="sl-paper sl-moments" data-stagger="120">
            <img className="sl-deco sl-deco--paper-tr" src={`${P}/spray-c.webp`} alt="" loading="lazy" />
            <h2 className="sl-script" data-reveal>{t('Moments to Remember')}</h2>
            <Rule />
            <p className="sl-sub" data-reveal>{t('Four frames, a thousand feelings')}</p>

            <div className="sl-frames" data-stagger="80">
              {content.gallery.slice(0, 4).map((caption, i) => (
                <figure className="sl-frame" key={caption} data-reveal>
                  <div className="sl-frame__img">
                    {content.photos?.[i] ? (
                      <img src={content.photos[i] as string} alt={caption} loading="lazy" />
                    ) : (
                      <span className="sl-frame__ph"><Icon name="i-camera" /></span>
                    )}
                  </div>
                  <figcaption className="sl-frame__cap">{caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Schedule — three circles */}
        <section className="sl-paper sl-schedule" id="schedule" data-stagger="120">
          <img className="sl-deco sl-deco--paper-bl" src={`${P}/spray-b.webp`} alt="" loading="lazy" />
          <h2 className="sl-script" data-reveal>{t('Schedule')}</h2>
          <Rule />
          <p className="sl-sub" data-reveal>{t('The Celebration')}</p>

          <div className="sl-trio" data-stagger="90">
            {content.events.map((ev) => (
              <article className="sl-trio__item" key={ev.name} data-reveal>
                <span className="sl-badge">
                  <Icon name={ev.icon} />
                  <Sprig className="sl-badge__sprig" />
                </span>
                <h3 className="sl-trio__name">{ev.name}</h3>
                <p className="sl-trio__time">{ev.when}</p>
                <p className="sl-trio__text">{ev.desc}</p>
                {/* The design gives every ceremony the one venue. A couple whose
                    ceremonies move should still see where each one is. */}
                {ev.venue !== content.venue && <p className="sl-trio__where">{ev.venue}</p>}
              </article>
            ))}
          </div>
        </section>

        {/* Details — and the practical strip, which is never hidden with them */}
        <section className="sl-paper sl-details" data-stagger="120">
          <p className="sl-aside sl-aside--r" aria-hidden="true">Same people<br />a brighter<br />forever<i>♥</i></p>
          <p className="sl-aside sl-aside--l" aria-hidden="true">Good<br />things<br />together<i>♥</i></p>

          <h2 className="sl-script" data-reveal>{t('Details')}</h2>
          <Rule />

          {show('essentials') && (
            <div className="sl-trio" data-stagger="90">
              {content.essentials.map((card) => (
                <article className="sl-trio__item" key={card.title} data-reveal>
                  <span className="sl-badge">
                    <Icon name={card.icon} />
                    <Sprig className="sl-badge__sprig" />
                  </span>
                  <h3 className="sl-trio__label">{card.title}</h3>
                  <span className="sl-dot" aria-hidden="true">♥</span>
                  <p className="sl-trio__text">{card.text}</p>
                </article>
              ))}
            </div>
          )}

          <div className="sl-extras" data-reveal>
            <GuestExtras content={content} inviteSlug={inviteSlug} previewSlug={previewSlug} />
            {show('wishes') && <WishesWall wishes={wishes} />}
          </div>
        </section>

        {/* RSVP */}
        <section className="sl-paper sl-respond" id="rsvp" data-stagger="120">
          <img className="sl-deco sl-deco--paper-tr" src={`${P}/spray-b.webp`} alt="" loading="lazy" />
          <h2 className="sl-script sl-script--rsvp" data-reveal>RSVP</h2>
          <Rule />
          <p className="sl-lead" data-reveal>{t('We would be delighted to have you with us')}</p>
          <div className="sl-rsvp-card" data-reveal>
            <RsvpForm
              block="sl-rsvp"
              invitationId={invitationId}
              groupId={groupId}
              events={content.events}
              deadline={content.deadline}
              submitLabel="Send message"
            />
          </div>
        </section>

        <footer className="sl-footer" data-parallax>
          <img className="sl-deco sl-deco--foot-tl" src={`${P}/spray-a.webp`} alt="" loading="lazy" />
          <img className="sl-deco sl-deco--foot-bl" src={`${P}/lanterns.webp`} alt="" loading="lazy" />
          <img className="sl-deco sl-deco--foot-br" src={`${P}/spray-b.webp`} alt="" loading="lazy" />
          <p className="sl-aside sl-aside--foot" aria-hidden="true">With love<br />always<i>♥</i></p>

          <div className="sl-footer__inner" data-stagger="140">
            <p className="sl-footer__msg" data-reveal>
              {content.closing ?? 'We can’t wait to celebrate with you!'}
            </p>
            <Rule />
            <p className="sl-footer__names" data-reveal>{content.a} &amp; {content.b}</p>
            <p className="sl-footer__by" data-reveal>
              Shahi Lavender — an invitation by <Link href="/">VideoGiri</Link>.
            </p>
            <Sprig />
          </div>
        </footer>
      </main>

      <Chrome
        musicUrl={content.musicUrl}
        className="sl-chrome"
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
