import type { Metadata } from 'next';
import './globals.css';
import { IconSprite } from '@/components/Icons';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { SITE_URL } from '@/lib/supabase/config';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Wedding Invitation Websites — VideoGiri',
    template: '%s — VideoGiri',
  },
  description:
    'Elegant wedding invitation websites your guests open instantly, RSVP in one tap and remember forever. Royal Indian templates from ₹999.',
  openGraph: {
    type: 'website',
    siteName: 'VideoGiri',
  },
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Jost:wght@300;400;500&family=Marcellus&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#4A0D1D" />
      </head>
      <body>
        <IconSprite />
        <RevealOnScroll />
        {children}
      </body>
    </html>
  );
}
