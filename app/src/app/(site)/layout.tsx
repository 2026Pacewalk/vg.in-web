import '@/styles/site.css';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { WhatsAppFloat } from '@/components/site/WhatsAppFloat';
import { getUser } from '@/lib/supabase/server';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();

  return (
    <>
      <SiteHeader signedIn={Boolean(user)} />
      <main id="main">{children}</main>
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}
