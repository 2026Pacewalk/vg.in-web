import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@/styles/templates/base.css';
import { getTemplateComponent } from '@/components/invite/registry';
import { LangProvider } from '@/components/invite/shared/LangContext';
import { LangSwitch } from '@/components/invite/shared/LangSwitch';
import { scriptFontClasses } from '@/components/invite/shared/scriptFonts';
import { TEMPLATES, getTemplate } from '@/lib/templates';
import { SITE_URL } from '@/lib/supabase/config';
import { isLang } from '@/lib/i18n';
import { OCCASION_COPY, displayNames, templateOccasion } from '@/lib/occasions';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplate(slug);
  if (!template) return { title: 'Template not found' };

  const { human, venue, city } = template.demo;
  const occasion = OCCASION_COPY[templateOccasion(template)].short.toLowerCase();
  const title = `${template.name} — ${displayNames(template.demo)}`;
  const description = `${human} · ${venue}, ${city}. A live demo of the ${template.name} ${occasion} invitation website by VideoGiri.`;

  return {
    title,
    description,
    openGraph: {
      title, description, url: `${SITE_URL}/preview/${slug}`, type: 'website',
      images: [{ url: `${SITE_URL}/api/og?preview=${slug}`, width: 1200, height: 630 }],
    },
    // The demos are installable too, so what a couple tries is what a guest gets.
    manifest: `/api/manifest?preview=${encodeURIComponent(slug)}`,
  };
}

export default async function TemplatePreviewPage({ params }: Props) {
  const { slug } = await params;
  const template = getTemplate(slug);
  const Invitation = getTemplateComponent(slug);
  if (!template || !Invitation) notFound();

  const content = template.demo;
  // The couple's chosen language, with an optional second one the guest can
  // switch to. Unknown values fall back to English rather than blank chrome.
  const lang = isLang(content.lang) ? content.lang : 'en';
  const alt = isLang(content.lang2) && content.lang2 !== lang ? content.lang2 : null;

  return (
    <div className={scriptFontClasses}>
      <LangProvider lang={lang} alt={alt}>
        <Invitation
          content={template.demo}
          previewSlug={slug}
          shareUrl={`${SITE_URL}/preview/${slug}`}
          backHref="/templates"
          backLabel="Back to templates"
          previewLabel={`${template.name} — sample invitation`}
        />
        <LangSwitch />
      </LangProvider>
    </div>
  );
}
