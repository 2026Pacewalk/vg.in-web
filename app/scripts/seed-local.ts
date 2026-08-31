/**
 * Seeds the local JSON database with templates, dummy logins and sample data,
 * so the dashboards can be exercised without any external service.
 *
 * Run from the app directory:
 *   npm run seed:local
 *
 * Re-running wipes and recreates everything.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import path from 'node:path';
import { TEMPLATES } from '../src/lib/templates.ts';

const SALT = 'videogiri-local-dev';
const hash = (p: string) => createHash('sha256').update(p + SALT).digest('hex');
const id = () => randomUUID();
const iso = (d: Date) => d.toISOString();

const now = new Date();
const daysAgo = (n: number) => iso(new Date(now.getTime() - n * 86400000));

// --- Accounts --------------------------------------------------------------
const ACCOUNTS = [
  { email: 'admin@videogiri.test', password: 'admin1234', name: 'VideoGiri Admin', phone: '+91 87388 00007', role: 'admin' as const },
  { email: 'siya@example.com', password: 'couple1234', name: 'Siya & Kabir', phone: '+91 98110 11111', role: 'user' as const },
  { email: 'aarav@example.com', password: 'couple1234', name: 'Aarav & Meera', phone: '+91 98220 22222', role: 'user' as const },
  { email: 'divya@example.com', password: 'couple1234', name: 'Divya & Karthik', phone: '+91 98330 33333', role: 'user' as const },
];

const users = ACCOUNTS.map((a, i) => ({
  id: id(), email: a.email, password_hash: hash(a.password), created_at: daysAgo(60 - i * 7),
}));

const profiles = ACCOUNTS.map((a, i) => ({
  id: users[i].id, email: a.email, full_name: a.name, phone: a.phone,
  role: a.role, created_at: users[i].created_at, updated_at: users[i].created_at,
}));

// --- Templates (mirrors supabase/seed.sql) ---------------------------------
const templates = TEMPLATES.map((t, i) => ({
  id: id(),
  slug: t.slug, name: t.name, style: t.style, blurb: t.blurb, signature: t.signature,
  price_inr: t.priceInr, was_inr: t.wasInr ?? null, categories: t.categories,
  card_icon: t.cardIcon, meta: t.meta, meta_icon: t.metaIcon, gate: t.gate,
  card: t.card, demo: t.demo,
  is_active: true, sort_order: i,
  created_at: daysAgo(90), updated_at: daysAgo(90),
}));

const bySlug = (s: string) => templates.find((t) => t.slug === s)!;

// --- Invitations -----------------------------------------------------------
const invitations = [
  {
    id: id(), user_id: users[1].id, template_id: bySlug('royal-lotus').id,
    slug: 'siya-kabir-a1b2c', status: 'published',
    content: bySlug('royal-lotus').demo, theme: {}, plan: 'royal',
    rsvp_open: true, rsvp_deadline: null, passcode: null,
    published_at: daysAgo(20), expires_at: null, view_count: 348,
    created_at: daysAgo(24), updated_at: daysAgo(3),
  },
  {
    id: id(), user_id: users[2].id, template_id: bySlug('crimson-royale').id,
    slug: 'aarav-meera-d4e5f', status: 'draft',
    content: bySlug('crimson-royale').demo, theme: {}, plan: 'signature',
    rsvp_open: true, rsvp_deadline: null, passcode: null,
    published_at: null, expires_at: null, view_count: 0,
    created_at: daysAgo(6), updated_at: daysAgo(1),
  },
  {
    id: id(), user_id: users[3].id, template_id: bySlug('temple-bells').id,
    slug: 'divya-karthik-g7h8i', status: 'published',
    content: bySlug('temple-bells').demo, theme: {}, plan: 'royal',
    rsvp_open: false, rsvp_deadline: null, passcode: null,
    published_at: daysAgo(11), expires_at: null, view_count: 122,
    created_at: daysAgo(14), updated_at: daysAgo(2),
  },
];

// --- Guest segments --------------------------------------------------------
// The office link shows the reception only; family sees the whole week.
const invite_groups = [
  { id: id(), invitation_id: invitations[0].id, name: 'Close family', slug: 'family-a1b2',
    events: [], note: null, created_at: daysAgo(22) },
  { id: id(), invitation_id: invitations[0].id, name: 'Office colleagues', slug: 'office-c3d4',
    events: ['Reception'], note: null, created_at: daysAgo(22) },
  { id: id(), invitation_id: invitations[0].id, name: 'College friends', slug: 'college-e5f6',
    events: ['Sangeet', 'Shaadi', 'Reception'], note: null, created_at: daysAgo(21) },
];

// --- RSVPs (against the first published invitation) ------------------------
const GUESTS: [string, string, 'yes' | 'no', number, string[], string][] = [
  ['Ritika Malhotra', '+91 99100 45671', 'yes', 4, ['Mehendi', 'Sangeet', 'Shaadi'], 'So happy for you both! Saving the dates.'],
  ['Aman Chhabra', '+91 99100 45672', 'yes', 2, ['Shaadi', 'Reception'], ''],
  ['Nikhil Rao', '+91 99100 45673', 'no', 0, [], 'Away for work that week — will celebrate when back.'],
  ['Harleen Gill', '+91 99100 45674', 'yes', 3, ['Haldi', 'Sangeet', 'Shaadi', 'Reception'], 'Booking flights tonight!'],
  ['Gurjot Singh', '+91 99100 45675', 'yes', 1, ['Reception'], ''],
  ['Shreya Iyer', '+91 99100 45676', 'yes', 2, ['Mehendi', 'Haldi'], 'Can I request a song for the Sangeet?'],
  ['Vivaan Kapoor', '+91 99100 45677', 'no', 0, [], 'Sorry to miss it. Sending love.'],
  ['Ananya Sharma', '+91 99100 45678', 'yes', 5, ['Shaadi', 'Reception', 'Vidaai'], 'The whole family is coming.'],
];

// Cycle responses through the segments so the per-segment counts are real.
const GROUP_FOR = [0, 1, 2, 0, 1, null, 2, 0];
const rsvps = GUESTS.map(([name, phone, attending, guests, events, message], i) => ({
  id: id(), invitation_id: invitations[0].id,
  group_id: GROUP_FOR[i] === null ? null : invite_groups[GROUP_FOR[i] as number].id,
  name, phone, email: null, attending, guests, events,
  message: message || null,
  // A few blessings already approved for the wishes wall.
  is_public: [0, 3, 5].includes(i),
  created_at: daysAgo(18 - i),
}));

// --- Orders ----------------------------------------------------------------
const orders = [
  { id: id(), user_id: users[1].id, invitation_id: invitations[0].id, plan: 'royal', amount_inr: 2499, status: 'paid', provider: 'razorpay', provider_ref: 'pay_LOCALTEST001', created_at: daysAgo(23), updated_at: daysAgo(23) },
  { id: id(), user_id: users[3].id, invitation_id: invitations[2].id, plan: 'royal', amount_inr: 2499, status: 'paid', provider: 'razorpay', provider_ref: 'pay_LOCALTEST002', created_at: daysAgo(13), updated_at: daysAgo(13) },
  { id: id(), user_id: users[2].id, invitation_id: invitations[1].id, plan: 'signature', amount_inr: 999, status: 'pending', provider: 'razorpay', provider_ref: null, created_at: daysAgo(5), updated_at: daysAgo(5) },
];

// --- Enquiries (contact-form leads) ----------------------------------------
const LEADS: [string, string, string | null, string, string, string, string, string][] = [
  ['Meghna Reddy', '+91 90000 11111', 'meghna@example.com', '2027-02-14', 'Temple Bells', 'Royal', 'Telugu ceremony in Hyderabad, three days.', 'new'],
  ['Arjun Bedi', '+91 90000 22222', null, '2027-01-09', 'Anand Karaj', 'Royal', 'Anand Karaj at the gurudwara, reception the same evening.', 'contacted'],
  ['Fatima Sheikh', '+91 90000 33333', 'fatima@example.com', '2026-12-20', 'Emerald Nikah', 'Signature', 'Nikah and walima, about 200 guests.', 'won'],
  ['Rohan Mehta', '+91 90000 44444', 'rohan@example.com', '', '', 'Help me choose', 'Just looking at options for next year.', 'lost'],
  ['Sneha Pillai', '+91 90000 55555', null, '2027-03-02', 'Whispering Leaves', 'Signature', '', 'new'],
];

const enquiries = LEADS.map(([name, phone, email, date, template, plan, message, status], i) => ({
  id: id(),
  name, phone, email,
  wedding_date: date || null,
  template: template || null,
  plan: plan || null,
  message: message || null,
  status,
  notes: status === 'contacted' ? 'Called Tuesday, sending a draft this week.' : null,
  source: i % 2 === 0 ? '/contact' : '/pricing',
  created_at: daysAgo(9 - i),
  updated_at: daysAgo(9 - i),
}));

// --- Music library ---------------------------------------------------------
// Only the synthesised drone ships with the repo — everything else in a real
// library needs a licence, which is the studio's call, not the seed's.
const music_tracks = [
  {
    id: id(), title: 'Tanpura drone', credit: 'Synthesised for VideoGiri',
    url: '/audio/tanpura.wav', duration: 24, mood: 'Calm',
    is_active: true, sort_order: 0,
    created_at: daysAgo(90), updated_at: daysAgo(90),
  },
];

// --- Write -----------------------------------------------------------------
const db = { users, sessions: [], profiles, templates, invitations, invite_groups, rsvps, orders, enquiries, music_tracks };

const dir = path.join(process.cwd(), '.localdb');
mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, 'db.json'), JSON.stringify(db, null, 2));

console.log(`Local database seeded at .localdb/db.json`);
console.log(
  `  ${templates.length} templates, ${invitations.length} invitations, ` +
  `${invite_groups.length} guest segments, ${rsvps.length} RSVPs, ${orders.length} orders, ` +
  `${enquiries.length} enquiries\n`,
);
console.log('Dummy logins:');
console.log('  ┌──────────────────────────┬──────────────┬────────────┐');
console.log('  │ email                    │ password     │ role       │');
console.log('  ├──────────────────────────┼──────────────┼────────────┤');
for (const a of ACCOUNTS) {
  console.log(`  │ ${a.email.padEnd(24)} │ ${a.password.padEnd(12)} │ ${a.role.padEnd(10)} │`);
}
console.log('  └──────────────────────────┴──────────────┴────────────┘');
