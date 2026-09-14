import type { Metadata } from 'next';
import Link from 'next/link';
import { TemplateGallery } from '@/components/site/TemplateGallery';
import { TEMPLATES } from '@/lib/templates';
import { isOccasion } from '@/lib/occasions';

export const metadata: Metadata = {
  title: 'Invitation Website Templates',
  description:
    'Browse VideoGiri invitation website templates — weddings (Hindu, Sikh, Islamic, South Indian and modern), engagements, birthdays, anniversaries, housewarmings and baby showers. Open any template as a live demo.',
};

interface Props {
  searchParams: Promise<{ occasion?: string }>;
}

export default async function TemplatesPage({ searchParams }: Props) {
  // `?occasion=birthday` opens the gallery on that invitation type, so links
  // from the home page and elsewhere land on the right designs.
  const { occasion } = await searchParams;
  const initialOccasion = isOccasion(occasion) ? occasion : 'all';

  return (
    <>
      <section className="page-head paper-grain">
        <div className="wrap">
          <span className="eyebrow" data-reveal>The collection</span>
          <h1 data-reveal style={{ ['--delay' as string]: '80ms' }}>Templates</h1>
          <p className="lede" data-reveal style={{ ['--delay' as string]: '160ms' }}>
            Every design below is a complete, mobile-first invitation website. Open any one as a
            live demo on your phone — that is exactly what your guests will see.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--sp-5)' }}>
        <div className="wrap">
          <TemplateGallery templates={TEMPLATES} initialOccasion={initialOccasion} />
        </div>
      </section>

      <section className="section" style={{ background: 'var(--paper-warm)' }}>
        <div className="wrap-narrow center">
          <div className="section-head center" data-reveal>
            <span className="eyebrow">Not seeing it?</span>
            <h2>We design bespoke invitations too</h2>
            <p className="lede">
              If you have a theme, a colour palette or an artwork in mind, our designers will
              build the whole invitation around it — including a matching invitation video.
            </p>
          </div>
          <div style={{ marginTop: 'var(--sp-5)' }} data-reveal>
            <Link className="btn" href="/contact?plan=bespoke">Talk to a designer</Link>
          </div>
        </div>
      </section>
    </>
  );
}
