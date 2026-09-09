'use client';

import { useEffect } from 'react';

/**
 * Registers the service worker, and marks the document when the app is running
 * as an installed app rather than in a browser tab.
 *
 * Registration waits for load: on a phone the invitation's artwork and fonts
 * are already competing for the connection, and the worker only matters from
 * the second visit onwards.
 *
 * Deliberately not registered in development — a cached shell during a dev
 * session means editing a file and seeing the old page, which costs more time
 * than it is worth.
 */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // A failed registration is not worth surfacing: the site works
        // without it, just without the offline copy.
      });
    };

    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });

    return () => window.removeEventListener('load', register);
  }, []);

  // Standalone mode gets its own hook so CSS can drop things that only make
  // sense in a browser — a "back to site" link, for instance.
  useEffect(() => {
    const mq = window.matchMedia('(display-mode: standalone)');
    const apply = () => {
      const installed =
        mq.matches ||
        // iOS predates display-mode and reports it here instead.
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      document.documentElement.dataset.standalone = String(installed);
    };

    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return null;
}
