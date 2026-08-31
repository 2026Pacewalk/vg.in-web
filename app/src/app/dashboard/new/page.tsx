import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { TEMPLATES } from '@/lib/templates';
import { createInvitation } from '@/lib/actions/invitations';

export const metadata: Metadata = { title: 'Choose a template' };

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function NewInvitationPage() {
  return (
    <>
      <div className="app-head">
        <div>
          <h1>Choose a template</h1>
          <p>
            We will fill it with sample content so you always have a complete invitation to edit.
            You can switch designs later.
          </p>
        </div>
        <Link className="btn btn--ghost btn--sm" href="/dashboard">
          <Icon name="i-back" width={14} height={14} />
          Back
        </Link>
      </div>

      <div className="inv-cards-grid">
        {TEMPLATES.map((t) => (
          <article className="inv-card-item" key={t.slug}>
            <div className="inv-card-item__top" style={{ background: t.card.bg, color: t.card.ink }}>
              <div>
                <p className="inv-card-item__names">
                  {t.demo.a} &amp; {t.demo.b}
                </p>
                <p className="inv-card-item__date">{t.demo.stamp}</p>
              </div>
            </div>

            <div className="inv-card-item__body">
              <div className="inv-card-item__row">
                <span className="table__strong">{t.name}</span>
                <span className="table__muted">{inr(t.priceInr)}</span>
              </div>
              <p className="table__muted" style={{ lineHeight: 1.6 }}>
                {t.signature}
              </p>

              <div className="inv-card-item__actions">
                <form action={createInvitation}>
                  <input type="hidden" name="template" value={t.slug} />
                  <button className="btn btn--sm" type="submit">
                    Use this design
                  </button>
                </form>
                <Link
                  className="btn btn--ghost btn--sm"
                  href={`/preview/${t.slug}`}
                  target="_blank"
                >
                  Preview
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
