import type { Metadata } from 'next';
import './globals.css';
import { IconSprite } from '@/components/Icons';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { PwaRegister } from '@/components/PwaRegister';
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
  icons: {
    icon: '/favicon.svg',
    // iOS ignores the manifest's icons and reads this instead.
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: 'VideoGiri',
    // The invitations are dark, so the status bar text has to be light. This
    // value lets the page paint under the bar rather than beside it, which is
    // what stops a white strip appearing above a full-bleed gate.
    statusBarStyle: 'black-translucent',
  },
  // Rendering under the notch and the home indicator is what separates an
  // installed invitation from a web page in a frame.
  other: { 'mobile-web-app-capable': 'yes' },
};

export const viewport = {
  themeColor: '#4A0D1D',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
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
      </head>
      <body>
        <IconSprite />
        <RevealOnScroll />
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
