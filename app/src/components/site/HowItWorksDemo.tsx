'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icons';

const FIELDS = [
  { label: 'Your names', value: 'Siya & Kabir' },
  { label: 'Occasion', value: 'Wedding' },
  { label: 'Date', value: '14 December 2026' },
  { label: 'Venue', value: 'The Maharaja Palace, Udaipur' },
];

/** Where each field starts in the overall run of typed characters. */
const OFFSETS = FIELDS.map((_, i) => FIELDS.slice(0, i).reduce((n, f) => n + f.value.length, 0));
const TOTAL = FIELDS.reduce((n, f) => n + f.value.length, 0);

type Phase = 'typing' | 'publishing' | 'live';

/**
 * The home page "how it works" demo: the editor fills itself in, publishes,
 * and the invitation appears on a phone.
 *
 * The server renders the finished state, so it reads correctly without
 * JavaScript and for anyone who prefers reduced motion — for them it never
 * animates. Otherwise it resets and plays once scrolled into view, and pauses
 * while off screen.
 */
export function HowItWorksDemo() {
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const [typed, setTyped] = useState(TOTAL);
  const [phase, setPhase] = useState<Phase>('live');
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const el = root.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!el || reduced.matches || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          setTyped(0);
          setPhase('typing');
        }
        setRunning(entry.isIntersecting);
      },
      { threshold: 0.35 },
    );
    io.observe(el);

    // Someone switching reduced motion on mid-loop gets the finished state.
    const onChange = () => {
      if (!reduced.matches) return;
      io.disconnect();
      setRunning(false);
      setTyped(TOTAL);
      setPhase('live');
    };
    reduced.addEventListener('change', onChange);

    return () => {
      io.disconnect();
      reduced.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    let delay: number;
    let next: () => void;

    if (phase === 'typing' && typed < TOTAL) {
      // A beat between fields, and a little unevenness, so it reads as typing.
      const fieldEnd = OFFSETS.includes(typed) && typed > 0;
      delay = (fieldEnd ? 420 : 0) + 45 + Math.random() * 45;
      next = () => setTyped((n) => n + 1);
    } else if (phase === 'typing') {
      delay = 650;
      next = () => setPhase('publishing');
    } else if (phase === 'publishing') {
      delay = 1000;
      next = () => setPhase('live');
    } else {
      delay = 4800;
      next = () => {
        setTyped(0);
        setPhase('typing');
      };
    }

    const t = window.setTimeout(next, delay);
    return () => window.clearTimeout(t);
  }, [typed, phase, running]);

  const shown = FIELDS.map((f, i) => Math.min(f.value.length, Math.max(0, typed - OFFSETS[i])));
  const active = phase === 'typing' ? Math.max(0, shown.findIndex((n, i) => n < FIELDS[i].value.length)) : -1;
  const live = phase === 'live';

  return (
    <div
      className="demo"
      ref={root}
      role="img"
      aria-label="Demo: names, occasion, date and venue are typed into the VideoGiri editor, published, and appear as a finished invitation on a phone."
    >
      <div className="demo__editor">
        <div className="demo__bar">
          <span /><span /><span />
          <em>Invitation editor</em>
        </div>
        <div className="demo__fields">
          {FIELDS.map((f, i) => (
            <div className="demo__field" key={f.label} data-active={i === active}>
              <span className="demo__label">{f.label}</span>
              <span className="demo__input">
                {f.value.slice(0, shown[i])}
                {i === active && <span className="demo__caret" />}
              </span>
            </div>
          ))}
        </div>
        <span className="demo__publish" data-state={phase}>
          {live && <Icon name="i-check" />}
          {phase === 'typing' ? 'Publish' : phase === 'publishing' ? 'Publishing…' : 'Published'}
        </span>
      </div>

      <span className="demo__arrow" />

      <div className="demo__stage">
        <div className="phone demo__phone" data-live={live}>
          <div className="phone__notch" />
          <div className="phone__screen">
            <div className="demo__skeleton">
              <span /><span /><span /><span />
            </div>
            <div className="phone__content demo__invite">
              <span className="phone__deco"><Icon name="i-lotus" /></span>
              <span className="phone__label">Together with their families</span>
              <span className="phone__names">Siya<span>&amp;</span>Kabir</span>
              <span className="phone__date">14 · December · 2026 · Udaipur</span>
              <span className="phone__pill">RSVP</span>
            </div>
          </div>
        </div>
        <span className="demo__toast" data-show={live}>
          <Icon name="i-rsvp" />
          New RSVP · 4 guests
        </span>
      </div>
    </div>
  );
}
