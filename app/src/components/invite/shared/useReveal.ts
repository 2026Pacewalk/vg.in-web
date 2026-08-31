'use client';

import { useEffect } from 'react';

/**
 * Adds `is-in` to [data-reveal] elements as they scroll into view. Runs only
 * after the gate opens, so nothing animates behind the cover.
 */
export function useReveal(active: boolean) {
  useEffect(() => {
    if (!active) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

    document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
      const step = Number(group.dataset.stagger) || 70;
      Array.from(group.children).forEach((child, i) => {
        (child as HTMLElement).style.setProperty('--delay', `${i * step}ms`);
      });
    });

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [active]);
}
