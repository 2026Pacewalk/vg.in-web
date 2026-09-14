import { ImageResponse } from 'next/og';
import { loadInvitation, hiddenAfterCelebration } from '@/lib/invitation';
import { getTemplate } from '@/lib/templates';
import { occasionOf, templateOccasion } from '@/lib/occasions';
import type { Occasion } from '@/lib/types';

export const runtime = 'nodejs';

/** The small capitals above the names, in each occasion's own voice. */
const EYEBROW: Record<Occasion, string> = {
  wedding: 'TOGETHER WITH THEIR FAMILIES',
  engagement: 'ARE GETTING ENGAGED',
  birthday: 'YOU ARE INVITED TO',
  anniversary: 'CELEBRATING THEIR ANNIVERSARY',
  housewarming: 'YOU ARE INVITED TO',
  'baby-shower': 'A BABY SHOWER FOR',
};

/** One line for occasions about one person or one family, a pair otherwise. */
function namesFor(occasion: Occasion, a: string, b: string): [string, string] {
  if (occasion === 'birthday') return [`${a}’s Birthday`, ''];
  if (occasion === 'housewarming') return [`The ${a} Family`, ''];
  return [a, b];
}

/**
 * The WhatsApp share card.
 *
 * These invitations spread almost entirely by being forwarded in family
 * groups, so the preview image is not decoration — it is the product's
 * shopfront. Generated per invitation in the template's own palette.
 *
 * A passcode-protected invitation gets a deliberately blank card: the whole
 * point of the passcode is that the details do not leak into a group chat.
 * So does one that has gone private after its celebration.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('invite');
  const preview = searchParams.get('preview');

  let a = 'Together';
  let b = 'Forever';
  let line = '';
  let eyebrow = EYEBROW.wedding;
  let card = { bg: '#200409', ink: '#F3E3BE', accent: '#C8A15A' };
  let blank: null | { title: string; note: string } = null;

  if (preview) {
    const t = getTemplate(preview);
    if (t) {
      const occasion = templateOccasion(t);
      [a, b] = namesFor(occasion, t.demo.a, t.demo.b);
      eyebrow = EYEBROW[occasion];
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
        blank = { title: 'A PRIVATE INVITATION', note: 'Ask the hosts for the passcode' };
      } else if (await hiddenAfterCelebration(loaded)) {
        blank = { title: 'A CELEBRATION REMEMBERED', note: 'This invitation is now private' };
      } else {
        const occasion = occasionOf(c);
        [a, b] = namesFor(occasion, c.a, c.b);
        eyebrow = EYEBROW[occasion];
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

        {blank ? (
          <>
            <div style={{ fontSize: 34, letterSpacing: 8, color: card.accent, display: 'flex' }}>
              {blank.title}
            </div>
            <div style={{ fontSize: 26, marginTop: 26, opacity: 0.7, display: 'flex' }}>
              {blank.note}
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 26, letterSpacing: 10, color: card.accent, display: 'flex' }}>
              {eyebrow}
            </div>
            <div
              style={{
                fontSize: b ? 104 : 92,
                lineHeight: 1.05,
                marginTop: 26,
                textAlign: 'center',
                display: 'flex',
              }}
            >
              {a}
            </div>
            {b && (
              <>
                <div style={{ fontSize: 46, color: card.accent, margin: '6px 0', display: 'flex' }}>
                  &amp;
                </div>
                <div style={{ fontSize: 104, lineHeight: 1.05, textAlign: 'center', display: 'flex' }}>
                  {b}
                </div>
              </>
            )}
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
