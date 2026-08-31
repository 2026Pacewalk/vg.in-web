# VideoGiri — Wedding Invitation SaaS

Next.js 16 + React 19 + TypeScript + Tailwind 4 + Supabase.

A marketing site, eight interactive invitation templates, a couple's dashboard
with a live editor and RSVP list, and a super-admin panel.

---

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. The marketing site and **all eight template
previews work immediately** — no database needed.

For the dashboards, seed the local database once and sign in with the dummy
accounts below:

```bash
npm run seed:local
```

Nothing else to install — no Docker, no Postgres. Connect Supabase when you
want real hosted accounts.

---

## Gallery photography

Each template ships with placeholder tiles. To generate real photography for
one, put your OpenAI key in `.env.local` (it is read from there and never
sent to the browser):

```
OPENAI_API_KEY=sk-...
```

Then:

```bash
npm run gen:images royal-lotus -- --dry-run   # show the prompts, spend nothing
npm run gen:images royal-lotus                # generate all six
npm run gen:images royal-lotus -- --only=2    # regenerate one slot
npm run gen:images -- --all                   # every template
```

The script generates with `gpt-image-1` at 1024x1536, resizes to 1000x1333,
converts to WebP q82, writes to `public/photos/<slug>/`, and rewrites that
template's `photos` array in `src/lib/templates.ts`. Rebuild to see them.

The optimisation step is not optional decoration — raw output runs about
4.5 MB an image, and these invitations are opened on Indian mobile data. The
Royal Lotus set went from 22.4 MB to 547 KB.

Prompts live in `scripts/gen-images.mjs`: a `STYLE` preamble per design so
each template gets photography in its own palette, and a `SCENES` list mapped
to that template's gallery captions. Edit those to change the look.

Costs are yours and roughly USD 0.15–0.20 an image at `quality: high`; drop
`QUALITY` to `medium` in the script to cut that. Always `--dry-run` first.

---

## Local database & dummy logins

The dashboards run against a **local JSON database** out of the box — no
Docker, no Postgres, no cloud account. Seed it once:

```bash
npm run seed:local
```

That writes `.localdb/db.json` with the 8 templates, 4 accounts, 3 invitations,
8 RSVPs and 3 orders. Then sign in at `/login` with:

| Email | Password | Role | What you see |
| --- | --- | --- | --- |
| `admin@videogiri.test` | `admin1234` | admin | `/admin` — every invitation, user, order |
| `siya@example.com` | `couple1234` | user | published Royal Lotus invite + 8 RSVPs |
| `aarav@example.com` | `couple1234` | user | a Crimson Royale draft |
| `divya@example.com` | `couple1234` | user | published Temple Bells, RSVPs closed |

Re-run `npm run seed:local` any time to wipe and start over. Delete
`.localdb/` to clear it entirely.

This is a **test harness, not a production store** — passwords are sha256 with
a fixed salt, and everything sits in one JSON file. It exists so the dashboards
can be exercised on a machine with nothing installed. It switches off
automatically the moment Supabase keys are present, and you can force it off
with `NEXT_PUBLIC_LOCAL_DB=off`.

The local client in `src/lib/localdb/client.ts` re-implements the row-level
security policies, so a couple sees only their own invitations locally exactly
as they would in production.

---

## Connecting Supabase

1. Create a free project at supabase.com. For India, pick the **Mumbai
   (ap-south-1)** region.
2. **SQL Editor → New query** → paste `supabase/schema.sql` → Run.
   This creates the tables, row-level security policies, triggers and the
   public `invite-photos` storage bucket.
3. Run `supabase/seed.sql` the same way to load the eight designs into the
   `templates` table.
4. Copy `.env.example` to `.env.local` and fill in the values from
   **Project Settings → API**:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

5. Restart the dev server, sign up at `/signup`, then make yourself an admin:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

`/admin` is now unlocked.

---

## Routes

| Route | What it is | Rendering |
| --- | --- | --- |
| `/` `/templates` `/pricing` `/about` `/faq` `/contact` | Marketing site | Static |
| `/preview/[slug]` | Full live demo of a template | Static (SSG) |
| `/i/[slug]` | A couple's published invitation | Server-rendered |
| `/login` `/signup` | Auth | Static |
| `/dashboard` | Their invitations | Server-rendered, auth required |
| `/dashboard/new` | Pick a template | Auth required |
| `/dashboard/invites/[id]` | The editor | Auth required |
| `/dashboard/invites/[id]/rsvps` | RSVP list + CSV export | Auth required |
| `/dashboard/settings` | Profile | Auth required |
| `/admin` | Overview, users, invitations, templates, orders | Admin only |
| `/api/rsvp` | Guest RSVP submission | Route handler |

`/i/[slug]` is deliberately **server-rendered**: WhatsApp and Google read the
couple's names, date and venue out of the HTML. A client-only render would ship
an empty shell and break every link preview — which is the main way these
invitations actually spread.

---

## Architecture

### Eight designs, not one design in eight colours

Each template is its own component, stylesheet, typography and opening
sequence. They differ in structure, not just palette:

| Template | Ground | Type | Opening | Ceremonies shown as | Gallery |
| --- | --- | --- | --- | --- | --- |
| Royal Lotus | dark maroon | Marcellus + Cormorant | rope → diyas → lotus → doors | farman scrolls | 4:5 grid |
| Crimson Royale | crimson | Cinzel + Cormorant | velvet curtains part | playbill, Act I–IV | filmstrip |
| Whispering Leaves | light sage | Cormorant + Karla | pressed-flower envelope | vine timeline | polaroid scatter |
| Grand Celebration | wine | Playfair + Jost | marigold garland lifts | Day 1/2/3 tabs | hero + grid |
| Emerald Nikah | emerald | Amiri + Jost | eight-point star dissolves | mehrab arch panels | arch tiles |
| Anand Karaj | ivory | Cormorant + Mukta | phulkari cloth draws aside | itinerary rows | square grid |
| Temple Bells | brass on maroon | Rozha One + Jost | temple doors, bells ring | brass plates | circular medallions |
| Peacock Blue | near-black teal | Fraunces + Jost | a hairline draws and splits | hairline table | full-bleed alternating |

Content shape differs too — Grand Celebration carries hosts, a gift registry
and a travel desk; Emerald Nikah, Anand Karaj and Temple Bells open with an
invocation; Peacock Blue deliberately carries almost nothing.

```
src/components/invite/
├── registry.ts              slug → component, dynamically imported
├── shared/                  logic only: gate, countdown, reveal, RSVP, chrome
└── templates/               one component per design
src/styles/templates/        one stylesheet per design, plus a thin base
```

Templates are loaded with `next/dynamic`, so a guest opening one invitation
never downloads the other seven designs or their fonts.

### Adding a ninth design

1. Add an entry to `src/lib/templates.ts` — the gallery-card palette, the gate
   name, and its demo content.
2. Write `src/components/invite/templates/YourDesign.tsx` and
   `src/styles/templates/your-design.css`.
3. Register it in `src/components/invite/registry.ts`.
4. Add a miniature case to `TemplateGallery.tsx` so its gallery card previews
   the design's own idiom.
5. Regenerate the seed:

```bash
node --experimental-strip-types scripts/gen-seed.ts
```

On a light ground, re-point the accent tokens well past the dark-theme values —
small uppercase labels need 4.5:1. Whispering Leaves and Anand Karaj show how.

### Security

Row-level security does the real enforcement, not the UI:

- A couple can only read and write their own invitations.
- Anyone may read an invitation whose `status = 'published'`.
- Guests may **insert** an RSVP, but only against a published invitation with
  `rsvp_open = true` — and cannot read anyone's responses.
- Only the owner (or an admin) can read the RSVP list.
- Admin checks go through a `security definer` `is_admin()` function so the
  policy on `profiles` does not recurse.

`middleware.ts` refreshes the session and guards `/dashboard` and `/admin`;
`src/app/admin/layout.tsx` re-checks the role server-side rather than trusting
the middleware alone.

---

## Payments

Going live is the paid moment. Building, editing and previewing are free, so a
couple sees exactly what they are buying before they buy it — `setStatus`
refuses to publish an invitation with no paid order against it.

Two rules hold throughout:

- **The price is never taken from the browser.** `/api/checkout` looks the
  amount up from `PLANS` by plan id. A price posted by the client is a price
  the client can change.
- **A payment counts only once its signature verifies.** The browser callback
  (`order_id|payment_id`) and the webhook (the raw request body) are both
  HMAC-SHA256 signed and compared in constant time.

Order rows are inserted by the couple but updated only by the service role, so
nobody can mark their own order paid. The webhook is the authoritative path —
a guest can close the tab — and `markOrderPaid` is idempotent, so whichever
of the two lands second is a no-op.

```
RAZORPAY_KEY_ID=          # Dashboard > Account & Settings > API Keys
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=  # Dashboard > Webhooks, subscribe to payment.captured
```

Point the webhook at `https://your-domain/api/webhooks/razorpay`. Without
`RAZORPAY_WEBHOOK_SECRET` that endpoint refuses every request, because it has
no way to tell Razorpay apart from anyone else.

**With no keys set, development runs a labelled sandbox** — a confirm dialog
stands in for the gateway so the whole flow (order row → plan upgrade → admin
Orders screen → publish) can be exercised offline. It is disabled outright in
production, where a fake paid order would be indistinguishable from a real one.

---

## Languages

English, Hindi (हिन्दी), Punjabi (ਪੰਜਾਬੀ) and Tamil (தமிழ்). Set one per
invitation in the editor, plus an optional second — guests then get a one-tap
switch, which is how one link serves colleagues and family at once.

`src/lib/i18n.ts` keys translations by their English source string, gettext
style, so `t('Our ceremonies')` says what it renders and anything untranslated
falls back to readable English rather than a raw key. 132 strings cover every
functional surface: the RSVP form, ceremony and gallery headings, countdown
units, calendar and weather controls, the scratch reveal, and each template's
own copy.

Each design keeps its own Latin typeface — Marcellus, Cinzel, Fraunces — and
`--font-indic` appends the matching Noto family *after* it in all 104 font
stacks. The browser then takes Latin glyphs from the design's face and Indic
glyphs from Noto, per glyph, in the same run. The Noto families are
`preload: false`, so an English invitation never downloads a script it will
not draw.

> The translations are careful but have not been reviewed by a native speaker.
> Have someone read the Punjabi and Tamil before a real couple sends them —
> an awkward phrase on a wedding card is not like an awkward phrase on a website.

---

## Photographs

Drop a photo on any gallery tile in the editor. `/api/upload` verifies you own
the invitation, then sharp honours the EXIF rotation, crops to 4:5 with
attention-based positioning and re-encodes as WebP: a 1.16 MB phone photo lands
at 88 KB, six tiles at about 525 KB. That is not a nicety — these invitations
are opened on Indian mobile data, and six untouched phone photos would make the
page unusable.

Uploads go to `public/uploads/` locally and to the `invite-photos` bucket
under `{user_id}/{invitation_id}/` in production, which is the prefix the
storage policy requires.

---

## Notifications

The couple is emailed as replies arrive, with a WhatsApp link to answer the
guest directly, and once more when their invitation goes live. Per-invitation
toggle in the editor.

Sending is best-effort and never awaited by the request — an RSVP is already
saved by the time any mail is attempted, and a guest must not watch a spinner
for our benefit. Guest names and messages are HTML-escaped before they reach
the email body.

Set `RESEND_API_KEY` to send for real. Without it, messages append to
`.localdb/outbox.log` so the whole path can be tested without mailing anyone
from a dev machine.

---

## Royal Lotus artwork

Three supplied paintings carry the design. 6.49 MB of PNG became 569 KB of
WebP, each with a portrait crop so the centre of the scene survives on a phone.

**The gate** (`bg/gate.webp`) is split across the two doors: each carries half
the same painting sized to the whole viewport, so together they read as one
unbroken arch and then part down its middle. The artwork hangs its own rope and
tassel dead centre, so the CSS tassel is gone — drawing a second one put two on
screen. The button is a hit area over the painted one, and pulling leans the
scene rather than moving a rope that is part of the picture.

The cover reveals in two beats: closed, there is one thing to do and nothing to
read; pulling the rope lights the diyas and the announcement fades up with them.
The copy keeps its layout space throughout so nothing shifts, and it is
`visibility: hidden` rather than merely transparent, so a screen reader does not
read out the names while the guest is still looking at a closed gate.

**The hero** (`bg/hero.webp`) bleeds across the top at its own proportions.
`cover` on a full-height section magnified a 1376px-wide scene until only the
masonry showed; the band now carries the painting's aspect ratio so the fade can
be pinned to the picture's own bottom edge.

**The cartouche** (`bg/story.webp`) is full-bleed and locked to the artwork's
proportions, which is what makes two sets of measured coordinates hold at every
width:

| | left | top | size |
|---|---|---|---|
| clear field (the story) | 36% | 18% | 28% x 52% |
| left name plate | 37.79% | 74.87% | 11.63% x 5.6% |
| right name plate | 50.87% | 74.87% | 11.63% x 5.6% |

Two things that came out of measuring rather than eyeballing:

- The rose field sits at mid-luminance. Gold on it is **3.90:1** — under AA — and
  no dark ink passes the other way either. A 30% wash of the template's own
  maroon takes it to **5.97:1** with the painted texture still reading through.
- The plate is a fixed 11.63% of the width, so a name longer than about nine
  characters overflowed into `overflow: hidden`. Clipping a bride's name is not
  an option, so the type scales to the name's length — 18.2px down to 11.1px,
  tested to fourteen characters.

Below 1024px the oval's interior is a few centimetres across, so the painting
becomes a header and the same markup lays out beneath it — masked above its own
name plates, since otherwise two empty boxes would sit directly above the real
names.

The other seven templates keep their original CSS-drawn designs.

---

## Music

Two sources, one picker. `/admin/music` is the studio's library: upload a track
with a title, credit and mood and it appears in every couple's chooser.
Switching one off removes it from the chooser but keeps it playing wherever it
is already chosen; deleting warns that it will silence those invitations.
Couples can also upload their own, which is stored under the invitation's id
rather than in the library.

Audio is validated by its **container signature**, not the browser-declared MIME
type — the type is chosen by the uploader. A PNG and a shell script, both
renamed `.mp3`, are rejected; a MIME check alone would have accepted them.

> Only add what VideoGiri holds a licence for. A wedding invitation is a
> published work, and a library track goes out on every couple's card.

### Collections

Each track carries a `collection` — Hindu, Punjabi, Muslim, South Indian — and
the couple's chooser groups by it, so they meet their own tradition first
rather than scrolling past everyone else's. Anything without one falls into
"More music".

### Bulk import

```bash
npm run import:music -- ./folder-of-mp3s --collection="Punjabi"
```

Copies each file into the library, reads its real duration from the MPEG frame
headers (Xing frame count where present, bitrate maths otherwise), and cleans
the title — an ID3 tag on a downloaded file is the whole YouTube headline, so
everything after the first `|` or `(` is dropped.

**Tracks import switched off.** They are invisible to couples until someone
turns them on in `/admin/music`, which is the moment to be sure of the rights.
Pass `--active` to skip that if the collection is already cleared.

### A note on preloading

The `<audio>` element is `preload="none"`. Playback only ever starts from a
user gesture — opening the gate, or the music button — so preloading meant
every guest downloaded several megabytes, most of them for music they never
turned on, before they had even opened the invitation.

---

## Enquiries

The contact form records the lead **before** handing the visitor to WhatsApp.
That order is the whole point: someone who filled the form and then never
pressed send in WhatsApp used to disappear without trace.

Leads land in `/admin/enquiries` with a new → contacted → won/lost pipeline,
follow-up notes, a WhatsApp reply link, and the page they came from, so ad
spend can be attributed. The studio is emailed on arrival, with `Reply-To` set
to the enquirer — hitting reply answers the customer.

Anyone may write an enquiry; only staff may read one. Worth knowing: the local
RLS emulation's `visible()` switch ends in `default: return rows`, which fails
*open* — a new table is world-readable until it gets an explicit case.
`enquiries` has one.

---

## Sections

Each optional section can be switched off in the editor — countdown, story,
gallery, essentials, registry, wishes. A couple with no photographs yet should
not be showing six empty tiles.

Sections are switched off, **not reordered**, and that is deliberate. These
eight designs take meaning from their sequence: Crimson Royale runs as Acts I
to IV, Grand Celebration as Day 1 to Day 3, Peacock Blue on a hairline rhythm.
Letting the gallery be dragged above the ceremonies would produce a card that
looks broken, and offering a control that makes the result worse is not a
feature.

The guard sits on `<WishesWall>` itself rather than on its section, because in
all eight templates that section also carries the calendar and weather strip —
switching the wishes off must not silently take "add to calendar" with it.

---

## What is not built yet

- **Automated WhatsApp messages.** Notifications email the couple and offer a
  one-tap WhatsApp link; sending WhatsApp *automatically* needs a Meta Business
  API account and pre-approved message templates, which is an account process
  rather than a code change.
- **Drag-and-drop layout editing.** The editor is a structured form. Sections
  can be switched off but not reordered — see above for why that is a decision
  rather than a gap.
- **Razorpay against live keys.** The signature logic is tested against a
  reimplementation of Razorpay's side (13 cases, including a tampered body and
  a re-serialised one), and the flow is tested end to end in sandbox — but it
  has never talked to Razorpay's servers. Run one test-mode payment before
  launch.

---

## Notes

- **Music** — every invitation ships with `public/audio/tanpura.wav`, a 24-second
  seamless tanpura drone generated by `scripts/gen-audio.mjs` (Karplus-Strong
  plucked strings over a soft pad). It is synthesised, not sampled, so there is
  no licence to clear. To use your own track, drop it at
  `public/audio/shehnai.mp3` — the browser takes the first source it can load,
  and that one is listed first. Music never autoplays: it starts only once the
  guest opens the gate, and the floating button mutes it.
- **Scratch-to-reveal** — the wedding date sits under a canvas foil the guest
  rubs away (`ScratchReveal`). Each design scratches off in its own metal. The
  date underneath is always real DOM text, so crawlers and screen readers never
  see a scratch card, and there is a keyboard-reachable reveal button.
- **Ornament** — traditional motifs are drawn as SVG in `shared/Ornaments.tsx`
  and used only where they belong: a mango-leaf thoranam and kolam corners on
  Temple Bells, jaali behind the mehrabs on Emerald Nikah, phulkari bands on
  Anand Karaj, paisley on Royal Lotus, a marigold string on Grand Celebration,
  gilt flourishes on Crimson Royale. Whispering Leaves and Peacock Blue carry
  none by design.
- **Accessibility** — every gate is keyboard operable, motion respects
  `prefers-reduced-motion` (the foil is skipped entirely), and each control is a
  real button or link. All eight designs were checked against their own ground
  for WCAG AA contrast; the two light designs carry deliberately darkened
  accents to clear 4.5:1.

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
```
