'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from './LangContext';

interface ScratchRevealProps {
  /** What sits under the foil — usually the wedding date. */
  children: React.ReactNode;
  /** BEM block for the template, e.g. "tb-scratch". */
  block: string;
  /** Prompt printed on the foil. */
  label?: string;
  /** Foil gradient stops, so each template scratches off in its own metal. */
  foil?: [string, string, string];
  /** Fraction of the surface that must be cleared before it auto-reveals. */
  threshold?: number;
  /** Fired once, when the date becomes visible. Lets a template hold back
   *  anything that would otherwise spoil the reveal. */
  onReveal?: () => void;
}

/**
 * A scratch card. The date is rendered normally in the DOM; a canvas sits over
 * it and is erased where the guest drags. Once enough is cleared the canvas
 * fades away entirely.
 *
 * The content underneath is always real text, so screen readers and search
 * engines never see a scratch card at all — and there is a keyboard-reachable
 * button for anyone who cannot drag.
 */
export function ScratchReveal({
  children,
  block,
  label = 'Scratch to reveal',
  foil = ['#C8A15A', '#F3E3BE', '#8A6A24'],
  threshold = 0.42,
  onReveal,
}: ScratchRevealProps) {
  const t = useT();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const revealedRef = useRef(false);

  /**
   * Templates pass `foil` as an inline array literal, so its identity changes
   * on every render. Keying on the joined value instead keeps `paint` stable —
   * otherwise the effect would re-run and repaint over a half-finished scratch.
   */
  const foilKey = foil.join('|');

  const reveal = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    onReveal?.();
  };

  /** Paint the foil, sized to the element and the device pixel ratio. */
  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const { width, height } = wrap.getBoundingClientRect();
    if (width === 0 || height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const stops = foilKey.split('|');
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.45, stops[1]);
    grad.addColorStop(1, stops[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // A little brushed-metal grain so it reads as foil rather than flat paint.
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    for (let i = -height; i < width; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + height, height);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(40,25,5,0.72)';
    ctx.font = `600 ${Math.max(10, Math.min(13, width / 26))}px Jost, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = label.toUpperCase();
    ctx.letterSpacing = '3px';
    ctx.fillText(text, width / 2, height / 2);
  }, [foilKey, label]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal();
      return;
    }
    paint();

    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      // Repainting resets the scratch, so only do it while still covered.
      if (!revealedRef.current) paint();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint]);

  /** How much of the foil has been cleared. Sampled, not exhaustive. */
  const clearedFraction = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return 0;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    // every 16th pixel is plenty to estimate coverage
    for (let i = 3; i < data.length; i += 4 * 16) {
      total++;
      if (data[i] < 40) clear++;
    }
    return total ? clear / total : 0;
  };

  const erase = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !wrap || !ctx) return;

    const rect = wrap.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const radius = Math.max(18, Math.min(34, rect.width / 12));

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = radius * 2;

    const prev = lastPoint.current;
    ctx.beginPath();
    if (prev) {
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    lastPoint.current = { x, y };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (revealed) return;
    drawing.current = true;
    lastPoint.current = null;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture unavailable; dragging still works.
    }
    erase(e.clientX, e.clientY);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawing.current || revealed) return;
    erase(e.clientX, e.clientY);
  };

  const stop = () => {
    if (!drawing.current) return;
    drawing.current = false;
    lastPoint.current = null;
    if (clearedFraction() >= threshold) reveal();
  };

  return (
    <div className={`scratch ${block}`} data-revealed={revealed} ref={wrapRef}>
      <div className="scratch__content">{children}</div>

      {!revealed && (
        <>
          <canvas
            ref={canvasRef}
            className="scratch__foil"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={stop}
            onPointerLeave={stop}
            onPointerCancel={stop}
            aria-hidden="true"
          />
          {/* Keyboard and screen-reader path — dragging is not required. */}
          <button
            type="button"
            className="scratch__skip"
            onClick={reveal}
          >
            {t('Reveal the date')}
          </button>
        </>
      )}
    </div>
  );
}
