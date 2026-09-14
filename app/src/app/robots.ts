import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/supabase/config';

/**
 * Private trees stay out of search. /i/ carries real couples' invitations —
 * those are shared by link, and must never be discoverable by search.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/dashboard', '/admin', '/api', '/i/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
