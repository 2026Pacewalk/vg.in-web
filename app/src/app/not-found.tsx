import Link from 'next/link';
import { Icon } from '@/components/Icons';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 'var(--sp-5)',
        textAlign: 'center',
        background: 'linear-gradient(180deg, var(--paper), var(--paper-warm))',
      }}
    >
      <div style={{ display: 'grid', gap: 'var(--sp-3)', justifyItems: 'center', maxWidth: '46ch' }}>
        <Icon name="i-lotus" width={54} height={54} style={{ color: 'var(--gold-500)' }} />
        <h1 style={{ fontSize: 'var(--t-xl)' }}>We could not find that page</h1>
        <p className="lede">
          The invitation may have been unpublished, or the link may have a typo in it. Do check
          with the couple who shared it.
        </p>
        <div style={{ display: 'flex', gap: 'var(--sp-3)', marginTop: 'var(--sp-3)', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link className="btn" href="/">Go to VideoGiri</Link>
          <Link className="btn btn--ghost" href="/templates">Browse templates</Link>
        </div>
      </div>
    </div>
  );
}
