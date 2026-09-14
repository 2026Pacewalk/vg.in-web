import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { CONTACT } from '@/lib/types';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Link className="brand" href="/">
              <span className="brand__mark">
                Video<em>Giri</em>
              </span>
              <span className="brand__tld">Invites</span>
            </Link>
            <p className="footer-about">
              Digital invitations designed in Zirakpur since 2016. Video invites, e-cards and
              wedding invitation websites for over a lakh celebrations.
            </p>
            <div className="social" style={{ marginTop: 'var(--sp-4)' }}>
              <a href="https://www.instagram.com/videogiri.in/" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                <Icon name="i-instagram" />
              </a>
              <a href="https://www.facebook.com/videogiri.in/" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                <Icon name="i-facebook" />
              </a>
              <a href="https://www.youtube.com/@videogiri" aria-label="YouTube" target="_blank" rel="noopener noreferrer">
                <Icon name="i-youtube" />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Invitations</h4>
            <ul>
              <li><Link href="/templates">All templates</Link></li>
              <li><Link href="/preview/royal-lotus">Royal Lotus demo</Link></li>
              <li><Link href="/pricing">Pricing</Link></li>
              <li><Link href="/signup">Start a project</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><Link href="/about">About VideoGiri</Link></li>
              <li><Link href="/faq">FAQs</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/affiliate">Become an affiliate</Link></li>
              <li><Link href="/login">Log in</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Reach us</h4>
            <ul>
              <li><a href={`tel:+${CONTACT.phoneRaw}`}>{CONTACT.phone}</a></li>
              <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
              <li>
                SCO 209, Green Lotus Avenue,
                <br />
                Singpura Gate, Zirakpur,
                <br />
                Punjab 140603
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} VideoGiri, powered by Pacewalk. All rights reserved.</span>
          <nav className="footer-legal" aria-label="Policies">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/refund">Refunds</Link>
            <Link href="/shipping">Shipping &amp; Delivery</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
