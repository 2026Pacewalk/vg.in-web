import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@/styles/templates/base.css';
import { getTemplateComponent } from '@/components/invite/registry';
import { LangProvider } from '@/components/invite/shared/LangContext';
import { LangSwitch } from '@/components/invite/shared/LangSwitch';
import { scriptFontClasses } from '@/components/invite/shared/scriptFonts';
import { PasscodeGate } from '@/components/invite/PasscodeGate';
import { CelebrationPassed } from '@/components/invite/CelebrationPassed';
import { loadInvitation, countView, hiddenAfterCelebration } from '@/lib/invitation';
import { SITE_URL } from '@/lib/supabase/config';
import { isLang } from '@/lib/i18n';
import { headline } from '@/lib/occasions';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await loadInvitation(slug);
  if (!loaded) return { title: 'Invitation not found' };

  const c = loaded.invitation.content;

  // Gone private: nothing about the couple goes into the preview either.
  if (await hiddenAfterCelebration(loaded)) {
    return {
      title: 'This celebration has passed',
      robots: { index: false, follow: false },
    };
  }

  // A private invitation must not leak its details into a link preview.
  if (loaded.invitation.passcode) {
    return {
      title: 'A private invitation',
      description: 'This invitation is protected by a passcode.',
      robots: { index: false },
      manifest: `/api/manifest?invite=${encodeURIComponent(slug)}`,
    };
  }

  const title = headline(c);
  const description = `${c.human} · ${c.venue}, ${c.city}. Tap to open our invitation and RSVP.`;

  return {
    title,
    description,
    openGraph: {
      title, description, url: `${SITE_URL}/i/${slug}`, type: 'website',
      images: [{ url: `${SITE_URL}/api/og?invite=${slug}`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE_URL}/api/og?invite=${slug}`] },
    robots: { index: false }, // a family invitation, not a public page
    // Installing this puts the couple's card on the home screen, scoped to
    // their own invitation — not our marketing app.
    manifest: `/api/manifest?invite=${encodeURIComponent(slug)}`,
  };
}

export default async function PublishedInvitationPage({ params }: Props) {
  const { slug } = await params;
  const loaded = await loadInvitation(slug);
  if (!loaded) notFound();

  const { invitation, templateSlug, locked } = loaded;

  if (await hiddenAfterCelebration(loaded)) {
    const l = invitation.content.lang;
    return <CelebrationPassed lang={isLang(l) ? l : 'en'} />;
  }

  if (locked) {
    return (
      <PasscodeGate
        invitationId={invitation.id}
        names={`${invitation.content.a} & ${invitation.content.b}`}
      />
    );
  }

  const content = invitation.content;
  // The couple's chosen language, with an optional second one the guest can
  // switch to. Unknown values fall back to English rather than blank chrome.
  const lang = isLang(content.lang) ? content.lang : 'en';
  const alt = isLang(content.lang2) && content.lang2 !== lang ? content.lang2 : null;

  const Invitation = getTemplateComponent(templateSlug);
  if (!Invitation) notFound();

  void countView(slug);

  return (
    <div className={scriptFontClasses}>
      <LangProvider lang={lang} alt={alt}>
        <Invitation
          content={invitation.content}
          invitationId={invitation.rsvp_open ? invitation.id : undefined}
          wishes={loaded.wishes}
          inviteSlug={slug}
          shareUrl={`${SITE_URL}/i/${slug}`}
          backHref="/"
          backLabel="Visit VideoGiri"
        />
        <LangSwitch />
      </LangProvider>
    </div>
  );
}
