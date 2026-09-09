import type { MetadataRoute } from 'next';

/**
 * The VideoGiri app itself — what a couple installs to manage their
 * invitation, and what a visitor gets if they install from the marketing site.
 *
 * A guest installing a wedding invitation gets a different manifest entirely:
 * /api/manifest?invite=<slug>, which carries that couple's names and their own
 * icon, so the thing on their phone says "Siya & Kabir" rather than the name of
 * the company that built it.
 *
 * start_url points at the dashboard rather than the marketing home page —
 * someone who installed this did so to get back to their own invitation, and
 * the source parameter separates installed traffic from browser traffic.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'VideoGiri — Wedding Invitations',
    short_name: 'VideoGiri',
    description:
      'Create and manage your wedding invitation website, and see who has replied.',
    start_url: '/dashboard?source=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#4A0D1D',
    theme_color: '#4A0D1D',
    lang: 'en-IN',
    categories: ['lifestyle', 'events', 'social'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'My invitations', url: '/dashboard?source=pwa' },
      { name: 'Who has replied', url: '/dashboard?source=pwa#rsvps' },
      { name: 'Browse templates', url: '/templates?source=pwa' },
    ],
  };
}
