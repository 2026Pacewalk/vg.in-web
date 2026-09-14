import Link from 'next/link';

/**
 * A business detail the owner has not supplied yet. Deliberately loud, so a
 * draft can never be mistaken for a finished policy — search the source for
 * `ToConfirm` to find every one before launch.
 */
export function ToConfirm({ children }: { children: React.ReactNode }) {
  return <mark className="to-confirm">[To confirm: {children}]</mark>;
}

const LEGAL_LINKS = [
  { href: '/terms', label: 'Terms of Service' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/refund', label: 'Refund & Cancellation' },
  { href: '/shipping', label: 'Shipping & Delivery' },
];

/** Shared frame for the four policy pages. */
export function LegalPage({
  eyebrow = 'Policies',
  title,
  updated,
  intro,
  current,
  children,
}: {
  eyebrow?: string;
  title: string;
  updated: string;
  intro: React.ReactNode;
  current: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <section className="page-head paper-grain">
        <div className="wrap">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="lede">{intro}</p>
          <p className="legal-updated">Last updated: {updated}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--sp-5)' }}>
        <div className="wrap legal-layout">
          <nav className="legal-nav" aria-label="Policies">
            <ul>
              {LEGAL_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={current === l.href ? 'page' : undefined}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <article className="legal">
            <p className="legal-draft" role="note">
              This policy is a working draft. Items marked <mark className="to-confirm">[To confirm]</mark> are
              still being finalised and will be completed before it takes effect.
            </p>
            {children}
          </article>
        </div>
      </section>
    </>
  );
}
