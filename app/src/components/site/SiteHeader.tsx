'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const NAV = [
  { href: '/templates', label: 'Templates' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQs' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader({ signedIn = false }: { signedIn?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className={`site-header${stuck ? ' is-stuck' : ''}`}>
      <div className="wrap site-header__inner">
        <Link className="brand" href="/" aria-label="VideoGiri home">
          <span className="brand__mark">
            Video<em>Giri</em>
          </span>
          <span className="brand__tld">Invites</span>
        </Link>

        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
        </button>

        <nav className="site-nav" id="site-nav" data-open={open}>
          <ul className="site-nav__list">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  className="site-nav__link"
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-cta">
          {signedIn ? (
            <Link className="btn btn--sm" href="/dashboard">
              Dashboard
            </Link>
          ) : (
            <>
              <Link className="btn btn--ghost btn--sm" href="/login">
                Log in
              </Link>
              <Link className="btn btn--sm" href="/signup">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
