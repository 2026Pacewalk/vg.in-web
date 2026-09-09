/* VideoGiri service worker.
 *
 * The point of this file is one scenario: a guest is standing in a banquet
 * hall on a phone with two bars, and taps the invitation on their home screen.
 * It should open, with the artwork, the same way an installed app would.
 *
 * Three strategies, because the right answer differs by what is being asked
 * for:
 *
 *   navigation   network first, cache as a fallback. An invitation whose date
 *                or venue has changed must not be served from last week.
 *   static       cache first. Next's build output is content-hashed and the
 *                template artwork only changes on deploy, so going to the
 *                network for it is pure latency.
 *   everything   never cached. RSVPs, the guest list, the weather and the
 *   else         checkout are either writes or genuinely live.
 *
 * Nothing under /api, /dashboard or /admin is ever stored. Those carry other
 * people's phone numbers and RSVP replies, and a shared phone would keep them
 * readable long after the browser session ended.
 */

const VERSION = 'vg-v1';
const SHELL = `${VERSION}-shell`;
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;

/* Enough to render the offline notice without a network. */
const PRECACHE = ['/offline', '/icons/icon-192.png', '/favicon.svg'];

/* Paths whose responses must never be written to a cache. */
const NEVER = [/^\/api\//, /^\/dashboard/, /^\/admin/, /^\/login/, /^\/signup/, /^\/auth/];

/* Static enough to serve from cache first. */
const STATIC_PATHS = [/^\/_next\/static\//, /^\/photos\//, /^\/audio\//, /^\/icons\//, /^\/uploads\//];

const isNever = (p) => NEVER.some((re) => re.test(p));
const isStatic = (p) => STATIC_PATHS.some((re) => re.test(p));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      // addAll rejects the whole batch if any one entry 404s, which would
      // leave the worker uninstalled. These are optional comforts.
      .then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

/** Cache first: return what we have, and refresh it in the background. */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) {
    // Revalidate without blocking the response.
    fetch(request)
      .then((res) => { if (res.ok) cache.put(request, res.clone()); })
      .catch(() => { /* offline: the cached copy is the answer */ });
    return hit;
  }
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

/** Network first: fall back to the last good copy, then to the notice. */
async function networkFirst(request) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    const hit = await cache.match(request);
    if (hit) return hit;

    const shell = await caches.open(SHELL);
    const offline = await shell.match('/offline');
    if (offline) return offline;

    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only ever touch our own GETs. A POSTed RSVP goes straight to the network.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isNever(url.pathname)) return;

  if (isStatic(url.pathname)) {
    event.respondWith(cacheFirst(request, STATIC));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
  }
});

/* Lets a new deploy take over without the guest having to close the app. */
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});
