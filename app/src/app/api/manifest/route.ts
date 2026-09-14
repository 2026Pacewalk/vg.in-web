import { loadInvitation, hiddenAfterCelebration } from '@/lib/invitation';
import { displayNames, templateOccasion } from '@/lib/occasions';
import { getTemplate } from '@/lib/templates';

export const runtime = 'nodejs';

/**
 * The manifest for one invitation.
 *
 * A guest who adds an invitation to their home screen should end up with the
 * couple's card sitting next to their other apps — "Siya & Kabir", in that
 * template's colours, opening straight into the invitation with no browser
 * chrome. Installing our marketing app instead would be the wrong object.
 *
 * ?invite=<slug>   published invitation
 * ?preview=<slug>  template demo, so the previews are installable too
 *
 * scope is pinned to the invitation's own path. That is what keeps the
 * installed window on the invitation: follow a link out of scope and the
 * phone hands it to the browser rather than swallowing it into the app.
 *
 * A passcode-protected invitation is deliberately anonymous here. The manifest
 * is fetched before the passcode is entered and the file is plain readable
 * JSON, so putting the couple's names in it would undo the passcode.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('invite');
  const preview = searchParams.get('preview');

  let name = 'Wedding Invitation';
  let short = 'Invitation';
  let description = 'A wedding invitation from VideoGiri.';
  let start = '/';
  let scope = '/';
  let theme = '#4A0D1D';
  let icon = '/api/icon';

  if (preview) {
    const t = getTemplate(preview);
    if (t) {
      name = displayNames({ ...t.demo, occasion: templateOccasion(t) });
      short = t.demo.a;
      description = `${t.demo.human} · ${t.demo.venue}, ${t.demo.city}`;
      theme = t.card.bg;
      icon = `/api/icon?preview=${encodeURIComponent(preview)}`;
    }
    start = `/preview/${preview}`;
    scope = `/preview/${preview}`;
  } else if (slug) {
    const loaded = await loadInvitation(slug);
    start = `/i/${slug}`;
    scope = `/i/${slug}`;
    icon = `/api/icon?invite=${encodeURIComponent(slug)}`;

    if (loaded) {
      const t = getTemplate(loaded.templateSlug);
      if (t) theme = t.card.bg;

      if (loaded.invitation.passcode) {
        name = 'A private invitation';
        short = 'Invitation';
        description = 'This invitation is protected by a passcode.';
      } else if (await hiddenAfterCelebration(loaded)) {
        // Gone private after the celebration: nothing about the hosts here either.
        name = 'A private invitation';
        short = 'Invitation';
        description = 'This celebration has passed.';
      } else {
        const c = loaded.invitation.content;
        name = displayNames(c);
        short = c.a;
        description = `${c.human} · ${c.venue}, ${c.city}`;
      }
    }
  }

  const body = {
    name,
    short_name: short.slice(0, 12),
    description,
    id: scope,
    start_url: `${start}?source=pwa`,
    scope,
    display: 'standalone',
    orientation: 'portrait',
    background_color: theme,
    theme_color: theme,
    icons: [
      { src: `${icon}${icon.includes('?') ? '&' : '?'}size=192`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `${icon}${icon.includes('?') ? '&' : '?'}size=512`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `${icon}${icon.includes('?') ? '&' : '?'}size=512&maskable=1`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      // The couple can rename themselves; an hour is soon enough to catch it
      // and long enough that every guest is not refetching this.
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

/** Present so the route is not treated as static during the build. */
export const dynamic = 'force-dynamic';

