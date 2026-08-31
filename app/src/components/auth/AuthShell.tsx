import Link from 'next/link';
import { Icon } from '@/components/Icons';

const POINTS = [
  'Pick from eight designs built for Indian weddings',
  'Edit names, ceremonies, venues and photos yourself',
  'Live RSVP list with phone numbers, exportable to CSV',
  'One link that works on every phone, worldwide',
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Icon name="i-mandala" className="auth-aside__mandala" />
        <Link className="brand" href="/">
          <span className="brand__mark" style={{ color: 'var(--gold-100)' }}>
            Video<em style={{ color: 'var(--gold-500)' }}>Giri</em>
          </span>
        </Link>
        <h2>Your wedding invitation, live in minutes.</h2>
        <p>
          Join over a lakh Indian families who sent their celebration as a link instead of a
          printed card.
        </p>
        <ul className="auth-points">
          {POINTS.map((p) => (
            <li key={p}>
              <Icon name="i-check" />
              {p}
            </li>
          ))}
        </ul>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Link className="auth-back" href="/">
            <Icon name="i-back" />
            Back to site
          </Link>
          {children}
        </div>
      </main>
    </div>
  );
}
