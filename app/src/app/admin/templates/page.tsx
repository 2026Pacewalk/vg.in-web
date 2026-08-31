import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { createClient } from '@/lib/supabase/server';
import { TEMPLATES } from '@/lib/templates';
import type { TemplateRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Templates' };

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Each design has its own opening sequence. */
const GATE_LABEL: Record<string, string> = {
  lotus: 'Rope & lotus',
  curtain: 'Velvet curtains',
  petal: 'Envelope seal',
  garland: 'Marigold garland',
  star: 'Eight-point star',
  phulkari: 'Phulkari cloth',
  temple: 'Temple doors',
  line: 'Drawn hairline',
};

export default async function AdminTemplatesPage() {
  const supabase = await createClient();

  const { data } = supabase
    ? await supabase.from('templates').select('*').order('sort_order')
    : { data: null };

  const rows = (data ?? []) as TemplateRow[];
  const seeded = rows.length > 0;

  return (
    <>
      <div className="app-head">
        <div>
          <h1>Templates</h1>
          <p>
            {seeded
              ? `${rows.length} designs in the catalogue.`
              : 'The catalogue is served from code until you seed the database.'}
          </p>
        </div>
      </div>

      {!seeded && (
        <p className="form-error" style={{ marginBottom: 'var(--sp-4)' }}>
          The templates table is empty, so couples cannot create invitations yet. Run{' '}
          <code>supabase/seed.sql</code> in the Supabase SQL editor to load these eight designs.
        </p>
      )}

      <section className="panel">
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Design</th>
                <th>Style</th>
                <th>Categories</th>
                <th>Price</th>
                <th>Gate</th>
                <th>Status</th>
                <th>Preview</th>
              </tr>
            </thead>
            <tbody>
              {(seeded ? rows : TEMPLATES).map((t) => {
                const slug = t.slug;
                const name = t.name;
                const style = t.style;
                const cats = 'categories' in t ? t.categories : (t as unknown as { categories: string[] }).categories;
                const price = 'price_inr' in t ? t.price_inr : (t as unknown as { priceInr: number }).priceInr;
                const gate = t.gate;
                const active = 'is_active' in t ? t.is_active : true;

                return (
                  <tr key={slug}>
                    <td className="table__strong">{name}</td>
                    <td>{style}</td>
                    <td className="table__muted">{cats.join(', ')}</td>
                    <td>{inr(price)}</td>
                    <td className="table__muted">{GATE_LABEL[gate] ?? gate}</td>
                    <td>
                      {active
                        ? <span className="badge badge--published">Active</span>
                        : <span className="badge badge--archived">Hidden</span>}
                    </td>
                    <td>
                      <Link className="btn-icon" href={`/preview/${slug}`} target="_blank">
                        <Icon name="i-eye" />
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="hint" style={{ marginTop: 'var(--sp-3)' }}>
          Prices and visibility are stored in the <code>templates</code> table. Edit them there,
          or from the Supabase table editor, and changes take effect immediately.
        </p>
      </section>
    </>
  );
}
