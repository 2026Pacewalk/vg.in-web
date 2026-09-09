'use client';

/**
 * The drifting layer every template sits under — petals falling through the
 * garden templates, lanterns and gold dust rising through the night ones.
 *
 * Positions are derived from the index, never from Math.random(). A random
 * layout would differ between the server render and the client render and
 * React would throw a hydration mismatch on every invitation.
 *
 * The motifs are CSS shapes rather than images: forty drifting <img> tags
 * would cost more than the background plate they drift over.
 */

export type AmbientKind = 'petal' | 'lantern' | 'leaf' | 'lotus' | 'spark';

interface AmbientProps {
  kind: AmbientKind;
  /** How many motifs. Keep it low on templates that already carry artwork. */
  count?: number;
  /** Extra class, for per-template colour. */
  className?: string;
}

/* A cheap integer hash. Same index always gives the same layout, and the
   spread is uneven enough that the eye does not read a pattern. */
function hash(n: number, salt: number): number {
  let h = (n + 1) * 374761393 + salt * 668265263;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const RISING: AmbientKind[] = ['lantern', 'spark'];

export function Ambient({ kind, count = 14, className }: AmbientProps) {
  const rising = RISING.includes(kind);

  return (
    <div
      className={`amb amb--${kind}${className ? ` ${className}` : ''}`}
      data-dir={rising ? 'rise' : 'fall'}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => {
        const x = hash(i, 1);
        const dur = 14 + hash(i, 2) * 16;        // 14s – 30s, so they desync
        const delay = -hash(i, 3) * dur;         // negative: mid-flight on load
        const scale = 0.55 + hash(i, 4) * 0.75;
        const drift = (hash(i, 5) - 0.5) * 2;    // -1 … 1, sideways sway
        const spin = hash(i, 6) > 0.5 ? 1 : -1;

        return (
          <i
            className="amb__m"
            key={i}
            style={{
              ['--x' as string]: `${(x * 100).toFixed(2)}%`,
              ['--dur' as string]: `${dur.toFixed(2)}s`,
              ['--delay' as string]: `${delay.toFixed(2)}s`,
              ['--scale' as string]: scale.toFixed(2),
              ['--drift' as string]: `${(drift * 60).toFixed(1)}px`,
              ['--spin' as string]: `${spin * 360}deg`,
            }}
          />
        );
      })}
    </div>
  );
}
