import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { TEMPLATES } from '@/lib/templates';
import { OCCASIONS, OCCASION_COPY, displayNames, templateOccasion } from '@/lib/occasions';
import { createInvitation } from '@/lib/actions/invitations';

export const metadata: Metadata = { title: 'Choose a template' };

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function NewInvitationPage() {
  // Grouped by what the invitation is for, in the order the gallery lists
  // occasions. An occasion with no designs yet is simply not shown.
  const groups = OCCASIONS
    .map((occasion) => ({ occasion, templates: TEMPLATES.filter((t) => templateOccasion(t) === occasion) }))
    .filter((g) => g.templates.length > 0);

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

      {groups.map(({ occasion, templates }) => (
        <section key={occasion} style={{ marginBottom: 'var(--sp-6)' }}>
          {groups.length > 1 && (
            <h2 style={{ margin: '0 0 var(--sp-3)', fontSize: 'var(--t-md)' }}>{OCCASION_COPY[occasion].label}</h2>
          )}
          <div className="inv-cards-grid">
            {templates.map((t) => (
              <article className="inv-card-item" key={t.slug}>
                <div className="inv-card-item__top" style={{ background: t.card.bg, color: t.card.ink }}>
                  <div>
                    <p className="inv-card-item__names">{displayNames(t.demo)}</p>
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
        </section>
      ))}
    </>
  );
}
