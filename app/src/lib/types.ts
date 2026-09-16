import type { Lang } from '@/lib/i18n';

// ============================================================================
// Shared domain types
// ============================================================================

export type UserRole = 'user' | 'admin';
export type InviteStatus = 'draft' | 'published' | 'archived';
export type RsvpAnswer = 'yes' | 'no';
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'refunded';

/** Every template ships its own opening sequence. */
export type GateKind =
  | 'lotus'     // Royal Lotus — rope, diyas, blooming lotus, carved doors
  | 'curtain'   // Crimson Royale — velvet theatre curtains part
  | 'petal'     // Whispering Leaves — a pressed-flower envelope unfolds
  | 'garland'   // Grand Celebration — a marigold garland lifts away
  | 'star'      // Emerald Nikah — an eight-point star dissolves
  | 'phulkari'  // Anand Karaj — embroidered cloth draws aside
  | 'temple'    // Temple Bells — temple doors swing, bells ring
  | 'agni'      // Saat Phere — seven diyas light around a fire, one per phera
  | 'line'      // Peacock Blue — a single hairline draws and splits
  | 'door'      // Shahi Lavender — palace doors swing open onto the lake
  | 'seal';     // Prem Darbar — a wax seal breaks and the envelope flap lifts

/** What the invitation is for. Wedding when absent. See `lib/occasions.ts`. */
export type Occasion = 'wedding' | 'engagement' | 'birthday' | 'anniversary' | 'housewarming' | 'baby-shower';

/**
 * A gallery badge. Only claims the catalogue can back: "new" is set by hand on
 * recent designs; popularity badges need real sales data before they are used.
 */
export type TemplateBadge = 'new' | 'limited' | 'bestseller';

/** One ceremony in the invitation timeline. */
export interface EventItem {
  icon: string;
  name: string;
  when: string;
  venue: string;
  desc: string;
  /** Optional grouping label, e.g. "Day One". Used by day-tabbed templates. */
  day?: string;
  /** ISO start time with offset. When set, guests can add this ceremony to
   *  their calendar; `when` stays the human-readable line. */
  startsAt?: string;
  /** Minutes. Defaults to 180 when adding to a calendar. */
  durationMins?: number;
}

/** One "good to know" card. */
export interface Essential {
  icon: string;
  title: string;
  text: string;
}

/** A hosting family. */
export interface Host {
  side: string;
  names: string;
  note?: string;
}

/** A gift-registry entry. */
export interface RegistryItem {
  label: string;
  detail: string;
  url?: string;
}

/**
 * Everything a couple can edit. Core fields are used by every template;
 * the optional block below is used only by the templates that call for it,
 * which is part of what makes the designs structurally different.
 */
export interface InviteContent {
  a: string;
  b: string;
  city: string;
  /** ISO datetime with timezone, drives the countdown. */
  iso: string;
  /** Human-readable date, e.g. "Monday, 14 December 2026". */
  human: string;
  /** Stamped date in the footer, e.g. "14 · DECEMBER · 2026". */
  stamp: string;
  venue: string;
  venueFull: string;
  /** Google Maps query string. */
  maps: string;
  hashtag: string;
  deadline: string;
  story: string;
  events: EventItem[];
  gallery: string[];
  /** Photo URLs aligned with `gallery`. Null means "show placeholder". */
  photos: (string | null)[];
  essentials: Essential[];

  // ---- Optional, template-specific ----------------------------------------
  /** What this invitation is for. Copied from the template; wedding when absent. */
  occasion?: Occasion;
  /** Birthday: the age being celebrated, e.g. "1st" or "60th". */
  age?: string;
  /** Anniversary: the years being celebrated, e.g. "25". */
  years?: string;
  /** Short line under the names, e.g. "Are getting married". */
  tagline?: string;
  /** An opening invocation — Bismillah, Ik Onkar, a Sanskrit shloka. */
  blessing?: string;
  /** Transliteration or translation shown under `blessing`. */
  blessingNote?: string;
  /** Hosting families, shown by Grand Celebration and Anand Karaj. */
  hosts?: Host[];
  /** Gift registry, shown by Grand Celebration. */
  registry?: RegistryItem[];
  /** Free-text travel note. */
  travelNote?: string;
  /** A short closing line above the signature. */
  closing?: string;
  /** Venue coordinates, used for the wedding-day forecast. */
  /** The formal line every Indian card carries, under the names. */
  invite?: string;
  /** Background music. Absent falls back to the bundled tanpura drone. */
  musicUrl?: string;
  musicTitle?: string;
  /** Section keys the couple switched off. Absent means everything shows. */
  hidden?: string[];
  /** Email the couple each time a guest responds. On unless turned off. */
  notifyRsvp?: boolean;
  /** Language the invitation chrome renders in. Defaults to English. */
  lang?: Lang;
  /** Optional second language. When set, guests get a switch between the two —
   *  the common case being an English card for colleagues and a regional one
   *  for family, on the same link. */
  lang2?: Lang;
  lat?: number;
  lon?: number;
  /** Live-stream URL for guests who cannot travel. */
  streamUrl?: string;
  /** What to wear, shown as a guest-information card. */
  dressCode?: { women?: string; men?: string };
  /** Accommodation note. */
  stay?: string;
  /** Gift preferences. */
  gifts?: string;
}

/** CSS custom property overrides, e.g. { "--bg": "#200409" }. */
export type ThemeVars = Record<string, string>;

/** A design the user can pick. */
export interface TemplateDef {
  slug: string;
  name: string;
  style: string;
  blurb: string;
  priceInr: number;
  wasInr?: number;
  categories: string[];
  /** Short description of what makes this design different, for the gallery. */
  signature: string;
  cardIcon: string;
  metaIcon: string;
  meta: string;
  gate: GateKind;
  /** Which occasion this design is for. Wedding when absent. */
  occasion?: Occasion;
  /** Optional gallery badge. */
  badge?: TemplateBadge;
  /** Palette used by the gallery card preview. */
  card: {
    bg: string;
    ink: string;
    accent: string;
    /** Which mini-preview treatment the gallery card uses. */
    layout: 'ornate' | 'stage' | 'airy' | 'magazine' | 'arch' | 'calm' | 'temple' | 'swiss' | 'lavender' | 'darbar' | 'peacock';
  };
  demo: InviteContent;
}

// ---------------------------------------------------------------------------
// Database row shapes
// ---------------------------------------------------------------------------

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

/**
 * A guest segment. Office colleagues get the reception only; family gets the
 * whole week. Each group has its own link, and every RSVP records which group
 * the guest came through — so the headcount is per-ceremony, not a guess.
 */
export interface InviteGroupRow {
  id: string;
  invitation_id: string;
  name: string;
  slug: string;
  /** Ceremony names this group may see. Empty means all of them. */
  events: string[];
  /** Optional line shown only to this group. */
  note: string | null;
  created_at: string;
}

export interface InvitationRow {
  id: string;
  user_id: string;
  template_id: string;
  slug: string;
  status: InviteStatus;
  content: InviteContent;
  theme: ThemeVars;
  plan: string;
  rsvp_open: boolean;
  rsvp_deadline: string | null;
  /** When set, guests must enter this before the invitation opens. */
  passcode: string | null;
  published_at: string | null;
  expires_at: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface TemplateRow {
  id: string;
  slug: string;
  name: string;
  style: string;
  blurb: string | null;
  price_inr: number;
  was_inr: number | null;
  categories: string[];
  skin: string;
  card_icon: string;
  gate: GateKind;
  seal_icon: string;
  story_motif: string;
  theme: ThemeVars;
  demo: InviteContent;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface RsvpRow {
  id: string;
  invitation_id: string;
  /** Which guest segment this response arrived through. */
  group_id: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  attending: RsvpAnswer;
  guests: number;
  events: string[];
  message: string | null;
  /** Approved by the couple for the public wishes wall. */
  is_public: boolean;
  created_at: string;
}

export interface OrderRow {
  id: string;
  user_id: string;
  invitation_id: string | null;
  plan: string;
  amount_inr: number;
  status: OrderStatus;
  provider: string;
  provider_ref: string | null;
  created_at: string;
  updated_at: string;
}

export interface MusicTrackRow {
  id: string;
  title: string;
  /** Who it is by, or where it came from — shown to the couple when choosing. */
  credit: string | null;
  url: string;
  /** Seconds, as reported by the browser at upload. 0 when unknown. */
  duration: number;
  /** Mehendi, Sangeet, Devotional… so the list can be browsed rather than scrolled. */
  mood: string | null;
  /** Which tradition the track belongs to, so a couple sees their own music
   *  first rather than scrolling past everyone else's. */
  collection: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type EnquiryStatus = 'new' | 'contacted' | 'won' | 'lost';

export interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  wedding_date: string | null;
  template: string | null;
  plan: string | null;
  message: string | null;
  status: EnquiryStatus;
  /** Free-text notes the studio adds while following up. */
  notes: string | null;
  /** Which page they came from, so ad spend can be attributed. */
  source: string | null;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

export interface Plan {
  id: string;
  name: string;
  priceInr: number;
  note: string;
  features: string[];
  featured?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'signature',
    name: 'Signature',
    priceInr: 999,
    note: 'A beautiful single-scroll invitation for an intimate wedding.',
    features: [
      'Choice of Signature templates',
      'Up to 3 ceremonies',
      'RSVP form & guest list',
      'Google Maps directions',
      '6 gallery photos',
      'Delivered in 24 hours',
    ],
  },
  {
    id: 'royal',
    name: 'Royal',
    priceInr: 2499,
    featured: true,
    note: 'The full celebration — interactive opening, every ceremony, every guest.',
    features: [
      'All templates including Royal Lotus',
      'Unlimited ceremonies',
      'Separate links per guest list',
      'Headcount per ceremony',
      'Passcode protection',
      'Interactive opening animation',
      'Up to 20 gallery photos & background music',
      'RSVP dashboard with CSV export',
      'Unlimited edits till the wedding',
    ],
  },
  {
    id: 'bespoke',
    name: 'Bespoke',
    priceInr: 5899,
    note: 'Designed from scratch around your theme, your artwork, your story.',
    features: [
      'Everything in Royal',
      'Custom illustration & motifs',
      'Caricature of the couple',
      'Matching invitation video',
      'Your own domain name',
      'Dedicated designer on WhatsApp',
    ],
  },
];

export const CONTACT = {
  phone: '+91 87388 00007',
  phoneRaw: '918738800007',
  email: 'hello@videogiri.com',
  address: 'SCO 209, Green Lotus Avenue, Singpura Gate, Zirakpur, Punjab 140603',
} as const;
