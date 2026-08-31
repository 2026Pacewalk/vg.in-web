'use client';

import { useEffect } from 'react';

/**
 * Adds `is-in` to every [data-reveal] element as it scrolls into view, and
 * stamps `js` on <html> so the hidden-until-revealed styles only apply once
 * scripting is confirmed working. Renders nothing.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('js');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

    // Stagger children of any [data-stagger] container.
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
  }, []);

  return null;
}
