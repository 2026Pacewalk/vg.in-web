import { loadInvitation, hiddenAfterCelebration } from '@/lib/invitation';
import { OCCASION_COPY, displayNames, occasionOf } from '@/lib/occasions';
import { buildIcs } from '@/lib/ics';
import { getTemplate } from '@/lib/templates';
import { SITE_URL } from '@/lib/supabase/config';

/**
 * Serves a calendar file for a published invitation, or for a template
 * preview so the button is demonstrable before anyone signs up.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('invite');
  const preview = searchParams.get('preview');
  const eventName = searchParams.get('event') ?? undefined;

  let content = null;
  let url = SITE_URL;

  if (preview) {
    const template = getTemplate(preview);
    if (template) {
      content = template.demo;
      url = `${SITE_URL}/preview/${preview}`;
    }
  } else if (slug) {
    const loaded = await loadInvitation(slug);
    // Never hand out a calendar file for a passcode-protected invitation, or
    // for one that has gone private after its celebration.
    if (loaded && !loaded.locked && !(await hiddenAfterCelebration(loaded))) {
      content = loaded.invitation.content;
      url = `${SITE_URL}/i/${slug}`;
    }
  }

  if (!content) return new Response('Not found', { status: 404 });

  const ics = buildIcs({ content, eventName, url });
  if (!ics) return new Response('No date available for that event', { status: 404 });

  const name = (eventName ?? `${displayNames(content)}-${OCCASION_COPY[occasionOf(content)].short}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${name}.ics"`,
      'Cache-Control': 'no-store',
    },
  });
}
