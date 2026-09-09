import { ImageResponse } from 'next/og';
import { loadInvitation } from '@/lib/invitation';
import { getTemplate } from '@/lib/templates';

export const runtime = 'nodejs';

/**
 * The home-screen icon for one invitation.
 *
 * When a guest installs an invitation, the thing that lands on their phone
 * should be the couple's, not ours — their initials, in their template's
 * palette. Sharing the OG card would not work: that image is 1200x630 and a
 * launcher wants a square.
 *
 * ?invite=<slug>   published invitation
 * ?preview=<slug>  template demo
 * &size=192|512    pixel size (default 512)
 * &maskable=1      full bleed, mark inside the 40% safe zone Android crops to
 *
 * A passcode-protected invitation gets the lotus and nothing else. The point
 * of the passcode is that the names do not leak, and an icon sitting on a
 * home screen is about as leaked as a name can get.
 */

const SIZES = new Set([192, 512]);

/** First letter of each name. Handles Devanagari and Tamil as well as Latin. */
function initials(a: string, b: string): string {
  const first = (s: string) => Array.from(s.trim())[0] ?? '';
  return `${first(a)}${first(b)}`.toUpperCase();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('invite');
  const preview = searchParams.get('preview');
  const maskable = searchParams.get('maskable') === '1';

  const asked = Number(searchParams.get('size'));
  const size = SIZES.has(asked) ? asked : 512;

  let card = { bg: '#4A0D1D', ink: '#F3E3BE', accent: '#C8A15A' };
  let mark = '';
  let locked = false;

  if (preview) {
    const t = getTemplate(preview);
    if (t) {
      card = { bg: t.card.bg, ink: t.card.ink, accent: t.card.accent };
      mark = initials(t.demo.a, t.demo.b);
    }
  } else if (slug) {
    const loaded = await loadInvitation(slug);
    if (loaded) {
      const t = getTemplate(loaded.templateSlug);
      if (t) card = { bg: t.card.bg, ink: t.card.ink, accent: t.card.accent };
      if (loaded.invitation.passcode) {
        locked = true;
      } else {
        mark = initials(loaded.invitation.content.a, loaded.invitation.content.b);
      }
    }
  }

  // Maskable icons are cropped by the launcher to whatever shape it likes, so
  // everything that matters has to sit within the middle 80%.
  const inset = maskable ? size * 0.19 : size * 0.09;
  const radius = maskable ? 0 : size * 0.21;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: card.bg,
          borderRadius: radius,
          position: 'relative',
        }}
      >
        {/* the hairline ring the printed cards carry */}
        <div
          style={{
            position: 'absolute',
            top: inset,
            left: inset,
            right: inset,
            bottom: inset,
            border: `${Math.max(2, size * 0.012)}px solid ${card.accent}`,
            borderRadius: maskable ? size : radius * 0.6,
            opacity: 0.5,
            display: 'flex',
          }}
        />
        <div
          style={{
            display: 'flex',
            fontFamily: 'serif',
            fontSize: locked || !mark ? size * 0.3 : size * 0.34,
            letterSpacing: size * 0.01,
            color: card.ink,
          }}
        >
          {locked || !mark ? '❦' : mark}
        </div>
      </div>
    ),
    {
      width: size,
      height: size,
      headers: {
        // Icons are fetched by the launcher at install time and rarely after.
        'Cache-Control': 'public, max-age=86400, s-maxage=604800',
      },
    },
  );
}
