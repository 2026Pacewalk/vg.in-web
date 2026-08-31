import { ImageResponse } from 'next/og';
import { loadInvitation } from '@/lib/invitation';
import { getTemplate } from '@/lib/templates';

export const runtime = 'nodejs';

/**
 * The WhatsApp share card.
 *
 * These invitations spread almost entirely by being forwarded in family
 * groups, so the preview image is not decoration — it is the product's
 * shopfront. Generated per invitation in the template's own palette.
 *
 * A passcode-protected invitation gets a deliberately blank card: the whole
 * point of the passcode is that the details do not leak into a group chat.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('invite');
  const preview = searchParams.get('preview');

  let a = 'Together';
  let b = 'Forever';
  let line = '';
  let card = { bg: '#200409', ink: '#F3E3BE', accent: '#C8A15A' };
  let locked = false;

  if (preview) {
    const t = getTemplate(preview);
    if (t) {
      ({ a, b } = t.demo);
      line = `${t.demo.human} · ${t.demo.venue}, ${t.demo.city}`;
      card = { bg: t.card.bg, ink: t.card.ink, accent: t.card.accent };
    }
  } else if (slug) {
    const loaded = await loadInvitation(slug);
    if (loaded) {
      const c = loaded.invitation.content;
      const t = getTemplate(loaded.templateSlug);
      if (t) card = { bg: t.card.bg, ink: t.card.ink, accent: t.card.accent };
      if (loaded.invitation.passcode) {
        locked = true;
      } else {
        a = c.a;
        b = c.b;
        line = `${c.human} · ${c.venue}, ${c.city}`;
      }
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: card.bg,
          color: card.ink,
          fontFamily: 'serif',
          padding: 64,
          position: 'relative',
        }}
      >
        {/* a hairline frame, the way a printed card is bordered */}
        <div
          style={{
            position: 'absolute',
            top: 28,
            left: 28,
            right: 28,
            bottom: 28,
            border: `2px solid ${card.accent}`,
            opacity: 0.45,
            display: 'flex',
          }}
        />

        {locked ? (
          <>
            <div style={{ fontSize: 34, letterSpacing: 8, color: card.accent, display: 'flex' }}>
              A PRIVATE INVITATION
            </div>
            <div style={{ fontSize: 26, marginTop: 26, opacity: 0.7, display: 'flex' }}>
              Ask the couple for the passcode
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 26, letterSpacing: 10, color: card.accent, display: 'flex' }}>
              TOGETHER WITH THEIR FAMILIES
            </div>
            <div
              style={{
                fontSize: 104,
                lineHeight: 1.05,
                marginTop: 26,
                textAlign: 'center',
                display: 'flex',
              }}
            >
              {a}
            </div>
            <div style={{ fontSize: 46, color: card.accent, margin: '6px 0', display: 'flex' }}>
              &amp;
            </div>
            <div style={{ fontSize: 104, lineHeight: 1.05, textAlign: 'center', display: 'flex' }}>
              {b}
            </div>
            {line && (
              <div
                style={{
                  fontSize: 27,
                  marginTop: 34,
                  opacity: 0.78,
                  textAlign: 'center',
                  display: 'flex',
                }}
              >
                {line}
              </div>
            )}
          </>
        )}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
