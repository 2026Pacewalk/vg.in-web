/**
 * Traditional ornaments, drawn as SVG so they scale and take the template's
 * colour from `currentColor`. Each is used by the designs it belongs to —
 * a thoranam over a South Indian mandapam, jaali behind a mehrab, phulkari
 * along a Punjabi border — rather than being sprinkled everywhere.
 */

/** Mango-leaf garland strung across a doorway. Tiles horizontally. */
export function Thoranam({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 44" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 6h240" stroke="currentColor" strokeWidth="1.5" fill="none" opacity=".7" />
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 10 + i * 20;
        const drop = i % 2 === 0 ? 30 : 22;
        return (
          <g key={i} transform={`translate(${x} 6)`}>
            <path d={`M0 0 C -7 ${drop * 0.45} -5 ${drop * 0.85} 0 ${drop} C 5 ${drop * 0.85} 7 ${drop * 0.45} 0 0 Z`}
                  fill="currentColor" opacity=".55" />
            <path d={`M0 2 V ${drop - 3}`} stroke="currentColor" strokeWidth=".7" opacity=".8" />
          </g>
        );
      })}
    </svg>
  );
}

/** Kolam — the dot-and-loop floor drawing set at a corner. */
export function KolamCorner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M6 74c0-24 4-40 20-52 12-9 28-12 48-12" />
        <path d="M14 74c0-20 4-33 17-43 11-8 25-11 43-11" />
        <path d="M26 52a10 10 0 1 0 20 0 10 10 0 1 0-20 0" />
        <path d="M36 52a5 5 0 1 0 0-.1" />
      </g>
      {[[22, 62], [40, 40], [62, 22], [30, 30], [52, 52]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.8" fill="currentColor" opacity=".8" />
      ))}
    </svg>
  );
}

/** Jaali — the pierced stone lattice. Tiles as a background panel. */
export function Jaali({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <pattern id="jaali-tile" width="40" height="40" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M20 2 L38 20 L20 38 L2 20 Z" />
            <path d="M20 10 L30 20 L20 30 L10 20 Z" />
            <path d="M0 0 L40 40 M40 0 L0 40" opacity=".35" />
          </g>
        </pattern>
      </defs>
      <rect width="120" height="120" fill="url(#jaali-tile)" />
    </svg>
  );
}

/** Ambi / paisley, the mango-seed motif. Mirrors for the opposite corner. */
export function Paisley({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true"
         style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
        <path d="M40 60c-18 0-30-12-30-26C10 20 20 8 34 8c11 0 18 7 18 16 0 8-6 14-13 14-5 0-9-3-9-8 0-4 3-7 7-7" />
        <path d="M36 52c-11-1-19-9-19-19 0-9 6-16 15-18" opacity=".65" />
        <circle cx="37" cy="30" r="2.4" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

/** Phulkari — the darn-stitch geometry of a Punjabi shawl. Tiles as a band. */
export function Phulkari({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 24" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="phulkari-tile" width="24" height="24" patternUnits="userSpaceOnUse">
          <g stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M0 12 L12 0 L24 12 L12 24 Z" />
            <path d="M6 12 L12 6 L18 12 L12 18 Z" opacity=".6" />
            <path d="M0 0 L24 24 M24 0 L0 24" opacity=".25" />
          </g>
        </pattern>
      </defs>
      <rect width="120" height="24" fill="url(#phulkari-tile)" />
    </svg>
  );
}

/** A strung marigold garland — round blooms on a thread. */
export function MarigoldString({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 240 30" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 8 Q60 22 120 22 T240 8" stroke="currentColor" strokeWidth="1.2" fill="none" opacity=".6" />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = 8 + i * 15;
        // follow the sag of the thread
        const t = x / 240;
        const y = 8 + Math.sin(t * Math.PI) * 13;
        return <circle key={i} cx={x} cy={y} r="5.5" fill="currentColor" opacity=".75" />;
      })}
    </svg>
  );
}

/** A framing flourish for a panel corner. */
export function CornerFlourish({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 90 90" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M2 88V44C2 21 21 2 44 2h44" />
        <path d="M12 88V48c0-20 16-36 36-36h40" />
        <path d="M24 30c9-2 17 4 17 13s-8 15-16 13c-6-2-9-8-7-13" />
        <circle cx="27" cy="43" r="3.4" />
      </g>
    </svg>
  );
}
