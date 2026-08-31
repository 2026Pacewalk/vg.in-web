/**
 * Generates a template's gallery photography with the OpenAI Images API,
 * optimises it for mobile, and wires the paths into src/lib/templates.ts.
 *
 *   node scripts/gen-images.mjs royal-lotus --dry-run     # show prompts, spend nothing
 *   node scripts/gen-images.mjs royal-lotus               # generate all six
 *   node scripts/gen-images.mjs royal-lotus --only=2      # just the missing slot
 *   node scripts/gen-images.mjs --all                     # every template
 *
 * Requires OPENAI_API_KEY in .env.local (or the environment). The key is read
 * from there and never printed.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const MODEL = 'gpt-image-1';
const SIZE = '1024x1536';     // portrait; the gallery tiles are 4:5 and crop
const QUALITY = 'high';       // 'low' | 'medium' | 'high'
const OUT_W = 1000;
const OUT_H = 1333;
const WEBP_QUALITY = 82;

/**
 * A look per design, prepended to every prompt so each template's photography
 * matches its own palette rather than all eight looking alike.
 */
const STYLE = {
  'royal-lotus':
    'Editorial Indian wedding photography in Udaipur, Rajasthan. Deep maroon and antique gold palette, marigold, carved sandstone palace, warm diya lamplight. Shot on 85mm, cinematic shallow depth of field, soft film grain, luxury magazine quality.',
  'crimson-royale':
    'Editorial Indian wedding photography in Jaipur. Rich crimson and gilt palette, theatrical warm lighting, palace mirror halls and chandeliers. Classic formal composition, 50mm, elegant and timeless.',
  'whispering-leaves':
    'Light, airy documentary wedding photography in Goa. Soft sage green and cream palette, natural daylight, tropical garden and banyan trees, linen textures. Bright, unposed, 35mm, gentle film look.',
  'grand-celebration':
    'Vibrant large Indian wedding photography in Delhi. Wine red and marigold orange palette, opulent decor, crowds and celebration, evening lighting. Energetic, glossy, high production value.',
  'emerald-nikah':
    'Refined Islamic wedding photography in Hyderabad. Deep emerald and gold palette, geometric jaali screens and arched mehrab doorways, modest elegant dress. Restrained, symmetrical, soft warm light.',
  'anand-karaj':
    'Warm Sikh wedding photography in Amritsar. Ivory, saffron and gold palette, gurdwara interiors, phulkari embroidery, daylight. Calm, respectful, gentle documentary style.',
  'temple-bells':
    'South Indian wedding photography in Chennai. Kanjivaram red, brass and turmeric palette, temple gopuram architecture, kolam floor patterns, jasmine flowers. Warm morning light, traditional and ceremonial.',
  'peacock-blue':
    'Modern minimal wedding photography in Jaipur. Deep teal and ivory palette, clean architectural lines, restrained styling, lots of negative space. Editorial, understated, natural light.',
};

/** What each gallery caption should actually depict, per template. */
const SCENES = {
  'royal-lotus': [
    'a young Indian couple laughing under a marigold flower archway on a rainy monsoon evening, string-light bokeh behind them',
    'elderly grandparents placing their hands in blessing on the bowed heads of a seated young couple in wedding dress',
    'the couple in full royal Rajasthani wedding attire on a palace terrace overlooking a lake at dusk',
    'macro still life of two gold wedding rings on an ornate carved brass plate scattered with marigold petals, candlelight',
    'the couple sharing morning chai in small brass cups on a sunlit balcony, an ordinary intimate moment',
    'an ornate mandap draped in marigold garlands at night, lit by hundreds of small oil lamps beside a lake',
  ],
  'crimson-royale': [
    'a couple meeting in a queue outside an old bookshop, warm street light',
    'two matching poetry books side by side on a wooden shelf, warm lamplight, still life',
    'a wide winter view of a Jaipur palace courtyard at golden hour',
    'a marriage proposal on a rooftop at dusk, city lights behind',
    'a large family group portrait in formal Indian dress inside a mirrored hall',
    'an empty decorated garden mandap awaiting the ceremony, chandeliers and crimson drapes',
  ],
  'whispering-leaves': [
    'a candid everyday moment of a couple cooking together in a bright kitchen',
    'a couple walking a coastal path with backpacks, soft daylight',
    'morning light through palm trees onto a verandah with coffee cups',
    'a quiet proposal under a large banyan tree, both laughing',
    'friends seated around a long outdoor table under festoon lights',
    'a simple ceremony arch of eucalyptus and white flowers under a banyan tree',
  ],
  'grand-celebration': [
    'an awkward but warm first family lunch around a crowded dining table',
    'a couple playing with their dog on a Delhi terrace',
    'a foggy Delhi winter morning walk, both in shawls',
    'a proposal moment with the ring, surprised delighted expression',
    'both large families together in coordinated festive outfits, group portrait',
    'a grand marigold-draped wedding lawn at night, lit stage and crowds dancing',
  ],
  'emerald-nikah': [
    'two hands almost touching across a table, henna on one, soft window light',
    'two families seated together in a formal drawing room, warm and welcoming',
    'a mehendi night with henna being applied, emerald and gold fabrics, lanterns',
    'an ornate emerald and gold nikah-nama document with a fountain pen, still life',
  ],
  'anand-karaj': [
    'two children playing on an Amritsar street, nostalgic warm tone',
    'a wedding celebration in a snowy Toronto winter, string lights',
    'volunteers serving langar in a gurdwara kitchen, steam and warmth',
    'hands folded in ardaas prayer, soft light, shallow depth of field',
    'a large Punjabi family portrait in traditional dress, phulkari shawls',
    'the golden domes of a gurdwara at sunrise, reflected in still water',
  ],
  'temple-bells': [
    'two people seated at the same table at a wedding, mid conversation, warm lamplight',
    'a brass filter coffee tumbler and dabara on a banana leaf, macro still life',
    'a Mylapore temple street at dawn, kolam patterns drawn on the ground',
    'an engagement ceremony with silk saris and jasmine garlands',
    'a large South Indian family group portrait outside a temple mandapam',
    'a temple mandapam decorated for muhurtham at dawn, brass lamps and jasmine',
  ],
  'peacock-blue': [
    'an ordinary Tuesday evening at home, two mugs on a small table, soft lamp light',
    'a minimal modern apartment interior with plants and warm evening light',
    'a quiet blue-painted Jaipur doorway, architectural detail',
    'a small intimate courtyard set for dinner at golden hour, one long table',
  ],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Reads OPENAI_API_KEY from the environment or .env.local. Never logged. */
function readKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY.trim();

  const envFile = path.join(process.cwd(), '.env.local');
  if (existsSync(envFile)) {
    for (const line of readFileSync(envFile, 'utf8').split('\n')) {
      const m = line.match(/^\s*OPENAI_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^["']|["']$/g, '');
    }
  }
  return null;
}

/** Pulls the gallery captions for a slug straight out of templates.ts. */
function captionsFor(slug) {
  const src = readFileSync(path.join(process.cwd(), 'src/lib/templates.ts'), 'utf8');
  const block = src.split(`slug: '${slug}'`)[1];
  if (!block) throw new Error(`Template "${slug}" not found in templates.ts`);
  const m = block.match(/gallery:\s*\[([\s\S]*?)\]/);
  if (!m) throw new Error(`No gallery array for "${slug}"`);
  return m[1]
    .split(',')
    .map((s) => s.trim().replace(/^['"]|['"],?$/g, ''))
    .filter(Boolean);
}

async function generate(key, prompt) {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1 }),
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = text;
    try { msg = JSON.parse(text).error?.message ?? text; } catch { /* keep raw */ }
    throw new Error(`${res.status} ${msg}`);
  }

  const json = await res.json();
  const item = json.data?.[0];
  if (item?.b64_json) return Buffer.from(item.b64_json, 'base64');
  if (item?.url) return Buffer.from(await (await fetch(item.url)).arrayBuffer());
  throw new Error('No image returned');
}

/** Rewrites the photos array for one template in templates.ts. */
function patchTemplates(slug, photos) {
  const file = path.join(process.cwd(), 'src/lib/templates.ts');
  let src = readFileSync(file, 'utf8');

  const head = src.indexOf(`slug: '${slug}'`);
  if (head === -1) throw new Error(`Template "${slug}" not found`);

  const start = src.indexOf('photos:', head);
  if (start === -1) throw new Error(`No photos field for "${slug}"`);

  // photos is either blanks(n) or an array literal
  const rest = src.slice(start);
  const end = rest.startsWith('photos: blanks(')
    ? start + rest.indexOf('\n') + 1
    : start + rest.indexOf('],') + 3;

  const body = photos
    .map((p) => (p ? `        '${p}',` : '        null,'))
    .join('\n');

  src = src.slice(0, start) + `photos: [\n${body}\n      ],\n` + src.slice(end);
  writeFileSync(file, src);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const all = args.includes('--all');
const onlyArg = args.find((a) => a.startsWith('--only='));
const only = onlyArg ? onlyArg.split('=')[1].split(',').map((n) => Number(n) - 1) : null;
const slugs = all ? Object.keys(SCENES) : args.filter((a) => !a.startsWith('--'));

if (slugs.length === 0) {
  console.error('Usage: node scripts/gen-images.mjs <template-slug> [--only=2,4] [--dry-run]');
  console.error('       node scripts/gen-images.mjs --all');
  console.error('\nTemplates:', Object.keys(SCENES).join(', '));
  process.exit(1);
}

const key = dryRun ? 'dry-run' : readKey();
if (!key) {
  console.error('OPENAI_API_KEY not found.\n');
  console.error('Add it to app/.env.local:');
  console.error('  OPENAI_API_KEY=sk-...\n');
  console.error('Then re-run. The key is read from that file and never printed.');
  process.exit(1);
}

for (const slug of slugs) {
  const style = STYLE[slug];
  const scenes = SCENES[slug];
  if (!style || !scenes) {
    console.error(`No prompts defined for "${slug}" — skipping.`);
    continue;
  }

  const captions = captionsFor(slug);
  const dir = path.join(process.cwd(), 'public/photos', slug);
  mkdirSync(dir, { recursive: true });

  console.log(`\n${slug} — ${scenes.length} images`);
  const photos = [];

  for (let i = 0; i < scenes.length; i++) {
    const name = `${String(i + 1).padStart(2, '0')}.webp`;
    const rel = `/photos/${slug}/${name}`;
    const dest = path.join(dir, name);

    // Keep existing files when regenerating only some slots.
    if (only && !only.includes(i)) {
      photos.push(existsSync(dest) ? rel : null);
      continue;
    }

    const prompt =
      `${style}\n\nScene: ${scenes[i]}.\n` +
      `This illustrates the caption "${captions[i] ?? ''}".\n` +
      `No text, no watermarks, no logos. Photorealistic.`;

    if (dryRun) {
      console.log(`  ${i + 1}. ${captions[i]}`);
      console.log(`     ${prompt.replace(/\n/g, ' ').slice(0, 150)}…`);
      photos.push(rel);
      continue;
    }

    process.stdout.write(`  ${i + 1}. ${captions[i]} … `);
    try {
      const png = await generate(key, prompt);
      await sharp(png)
        .resize(OUT_W, OUT_H, { fit: 'cover', position: 'attention' })
        .webp({ quality: WEBP_QUALITY })
        .toFile(dest);
      const kb = Math.round((await sharp(dest).metadata()).size / 1024);
      console.log(`ok (${kb} KB)`);
      photos.push(rel);
    } catch (err) {
      console.log(`FAILED — ${err.message}`);
      photos.push(existsSync(dest) ? rel : null);
    }
  }

  if (!dryRun) {
    patchTemplates(slug, photos);
    console.log(`  → wired ${photos.filter(Boolean).length}/${photos.length} into templates.ts`);
  }
}

if (dryRun) {
  console.log('\nDry run — nothing generated, nothing charged.');
} else {
  console.log('\nDone. Rebuild to see them:  npm run build && npm run start');
}
