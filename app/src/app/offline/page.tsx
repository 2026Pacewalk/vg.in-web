import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'No connection',
  robots: { index: false },
};

/**
 * Shown by the service worker when a navigation fails and nothing matching is
 * in the cache. An invitation the guest has already opened is served from the
 * cache instead and never reaches this page.
 */
export default function OfflinePage() {
  return (
    <main className="offline">
      <div className="offline__card">
        <span className="offline__mark" aria-hidden="true">❦</span>
        <h1>You are offline</h1>
        <p>
          This page has not been opened on this phone yet, so there is no copy
          saved to show you. Reconnect and it will load.
        </p>
        <p className="offline__hint">
          Invitations you have already opened will still work without a signal.
        </p>
      </div>

      <style>{`
        .offline {
          min-height: 100svh;
          display: grid;
          place-items: center;
          padding: 2rem calc(1.5rem + env(safe-area-inset-left)) 2rem calc(1.5rem + env(safe-area-inset-right));
          background: linear-gradient(178deg, #4A0D1D, #2A0714);
          color: #F3E3BE;
          font-family: system-ui, sans-serif;
          text-align: center;
        }
        .offline__card {
          max-width: 30rem;
          display: grid;
          gap: 1rem;
          justify-items: center;
        }
        .offline__mark { font-size: 2.4rem; color: #C8A15A; }
        .offline h1 {
          font-size: clamp(1.5rem, 6vw, 2.1rem);
          font-weight: 400;
          letter-spacing: 0.04em;
          margin: 0;
        }
        .offline p { margin: 0; line-height: 1.7; opacity: 0.82; }
        .offline__hint { font-size: 0.85rem; opacity: 0.6; }
      `}</style>
    </main>
  );
}
