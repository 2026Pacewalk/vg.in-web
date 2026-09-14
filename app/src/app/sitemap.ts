import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/supabase/config';
import { TEMPLATES } from '@/lib/templates';

/** Public marketing pages, then a live demo for every template. */
const PAGES: [path: string, priority: number][] = [
  ['', 1],
  ['/templates', 0.9],
  ['/pricing', 0.9],
  ['/faq', 0.7],
  ['/about', 0.6],
  ['/contact', 0.6],
  ['/affiliate', 0.5],
  ['/terms', 0.3],
  ['/privacy', 0.3],
  ['/refund', 0.3],
  ['/shipping', 0.3],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map(([path, priority]) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: 'monthly' as const,
      priority,
    })),
    ...TEMPLATES.map((t) => ({
      url: `${SITE_URL}/preview/${t.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
