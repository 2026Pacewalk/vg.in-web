// Generates supabase/seed.sql from the template catalogue.
// Run from the app directory:
//   node --experimental-strip-types scripts/gen-seed.ts
import { writeFileSync } from 'node:fs';
import { TEMPLATES } from '../src/lib/templates.ts';

const q = (s: unknown) => `'${String(s).replace(/'/g, "''")}'`;
const arr = (a: string[]) => `ARRAY[${a.map(q).join(',')}]::text[]`;
const json = (o: unknown) => `${q(JSON.stringify(o))}::jsonb`;

const rows = TEMPLATES.map((t, i) => `  (
    ${q(t.slug)}, ${q(t.name)}, ${q(t.style)}, ${q(t.blurb)}, ${q(t.signature)},
    ${t.priceInr}, ${t.wasInr ?? 'NULL'}, ${arr(t.categories)},
    ${q(t.cardIcon)}, ${q(t.meta)}, ${q(t.metaIcon)}, ${q(t.gate)},
    ${json(t.card)}, ${json(t.demo)}, true, ${i}
  )`).join(',\n');

writeFileSync('supabase/seed.sql', `-- ============================================================================
-- VideoGiri — template seed
-- Generated from src/lib/templates.ts by gen-seed.ts.
-- Re-run after changing the catalogue:
--   node --experimental-strip-types gen-seed.ts
-- Safe to re-run against the database: rows are updated in place by slug.
-- ============================================================================

insert into public.templates
  (slug, name, style, blurb, signature, price_inr, was_inr, categories,
   card_icon, meta, meta_icon, gate, card, demo, is_active, sort_order)
values
${rows}
on conflict (slug) do update set
  name       = excluded.name,
  style      = excluded.style,
  blurb      = excluded.blurb,
  signature  = excluded.signature,
  price_inr  = excluded.price_inr,
  was_inr    = excluded.was_inr,
  categories = excluded.categories,
  card_icon  = excluded.card_icon,
  meta       = excluded.meta,
  meta_icon  = excluded.meta_icon,
  gate       = excluded.gate,
  card       = excluded.card,
  demo       = excluded.demo,
  sort_order = excluded.sort_order,
  updated_at = now();
`);

console.log(`seed.sql regenerated — ${TEMPLATES.length} templates`);
console.log('gates:', TEMPLATES.map((t) => `${t.slug}=${t.gate}`).join(', '));
