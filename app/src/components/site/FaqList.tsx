import Link from 'next/link';
import type { FaqItem } from '@/lib/faq';

/** The accordion used on /faq and in the home page preview. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq" data-reveal>
      {items.map((item) => (
        <details key={item.q}>
          <summary>{item.q}</summary>
          <p className="faq__a">
            {item.a}
            {item.link && (
              <>
                {' '}
                <Link className="faq__link" href={item.link.href}>{item.link.label}</Link>
              </>
            )}
          </p>
        </details>
      ))}
    </div>
  );
}
