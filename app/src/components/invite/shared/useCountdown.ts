'use client';

import { useEffect, useState } from 'react';

export interface CountdownParts {
  d: string;
  h: string;
  m: string;
  s: string;
  done: boolean;
}

const pad = (n: number) => (n < 10 ? `0${n}` : String(n));

/**
 * Ticks to the target date. Returns dashes until mounted so the server and
 * client markup agree on the first paint.
 */
export function useCountdown(iso: string): CountdownParts {
  const [parts, setParts] = useState<CountdownParts>({
    d: '—', h: '—', m: '—', s: '—', done: false,
  });

  useEffect(() => {
    const target = new Date(iso).getTime();
    if (Number.isNaN(target)) return;

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setParts({ d: '0', h: '00', m: '00', s: '00', done: true });
        return;
      }
      const total = Math.floor(diff / 1000);
      setParts({
        d: String(Math.floor(total / 86400)),
        h: pad(Math.floor((total % 86400) / 3600)),
        m: pad(Math.floor((total % 3600) / 60)),
        s: pad(total % 60),
        done: false,
      });
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [iso]);

  return parts;
}
