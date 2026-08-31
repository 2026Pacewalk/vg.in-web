# VideoGiri — Wedding Invitation Websites

A static marketing site plus a complete, interactive wedding invitation template
(**Royal Lotus**). Plain HTML, CSS and JavaScript — no build step, no dependencies.
Upload the folder to any host and it works.

---

## Structure

```
.
├── index.html                     Homepage
├── templates.html                 Template gallery
├── pricing.html                   Plans and comparison
├── about.html                     Company story
├── faq.html                       FAQs (with FAQPage schema)
├── contact.html                   Enquiry form
├── assets/
│   ├── css/base.css               Design tokens, reset, shared components
│   ├── css/site.css               Marketing site styles
│   ├── js/site.js                 Nav, filters, reveals, forms
│   ├── img/sprite.svg             Master copy of the icon set
│   └── audio/                     Drop shehnai.mp3 here (see README inside)
└── templates/
    └── royal-lotus/
        ├── index.html             The live invitation
        ├── royal-lotus.css
        ├── royal-lotus.js
        └── photos/                Couple photographs (see README inside)
```

## Running it locally

Any static server works. With Node installed:

```bash
npx serve .
```

Opening `index.html` directly from disk also works — the icon sprite is inlined
in every page for exactly that reason.

---

## The Royal Lotus template

A single scrolling invitation with an interactive opening sequence:

1. **Pull the rope** (drag it, tap it, or press Enter) — a string of diyas lights
   up one by one and a warm glow floods the gate.
2. **Tap the lotus** — the petals bloom, the carved doors part, and the
   invitation is revealed. Scrolling is locked until this happens.

Then: couple, live countdown, six ceremony scrolls with Google Maps links, love
story, gallery wall, guest essentials, RSVP form and footer. A floating control
cluster gives back-to-templates, WhatsApp share and a music toggle.

### Making one for a client

Copy the folder and edit the HTML — everything is plain text, no database:

```bash
cp -r templates/royal-lotus templates/siya-kabir
```

| What to change | Where |
| --- | --- |
| Names | `.gate__names` and `.rl-couple__names` |
| Date and venue | `.rl-couple__meta`, plus `<title>` and the OG tags |
| Countdown target | `data-countdown="2026-12-14T18:30:00+05:30"` |
| Ceremonies | The six `<details class="scroll-card">` blocks |
| Map links | Every `https://maps.google.com/?q=...` href |
| Love story, hashtag | `.rl-story__text`, `.rl-hashtag` |
| Photographs | `templates/<name>/photos/` — see the README in that folder |
| Music | `assets/audio/shehnai.mp3` — see the README in that folder |
| Colours | The `--rl-*` variables at the top of `royal-lotus.css` |

Recolouring the whole invitation is a handful of variables. For example, an
emerald version:

```css
.rl { --rl-bg: #07211A; --rl-maroon: #14493C; --rl-maroon-l: #1F6B54; }
```

---

## Wiring up the forms

Both the RSVP form and the contact form are **front-end only** right now. They
validate, show a confirmation and reset — but nothing is stored or sent.

- RSVP: `templates/royal-lotus/index.html`, marked `data-rsvp`
- Contact: `contact.html`, marked `data-demo-form`

To make them live, give the `<form>` an `action` and `method` and remove the
`preventDefault()` in the matching handler (`royal-lotus.js` or `assets/js/site.js`).
A Google Apps Script bound to a Sheet is the usual low-cost route for RSVPs —
it gives you the exportable guest list without a backend.

---

## Before going live

- [ ] Verify the studio address and phone in the footer of every page
- [ ] Point the forms at a real endpoint (above)
- [ ] Replace the gallery placeholders with real photographs
- [ ] Add a favicon and an OG share image (`og:image`)
- [ ] Update `<link rel="canonical">` if the paths differ from `videogiri.com/`
- [ ] Confirm the `aggregateRating` in the homepage JSON-LD reflects real,
      displayed reviews — Google requires the reviews be visible on the page

## Notes on the build

- **Fonts** — Marcellus (display), Cormorant Garamond (names), Jost (body),
  loaded from Google Fonts. Self-host them if you want zero external requests.
- **Accessibility** — the gate is keyboard operable, focus moves to the lotus
  once lit, motion respects `prefers-reduced-motion`, and every control is a
  real button or link.
- **No-JS safety** — reveal animations are scoped to `html.js`, and a 4-second
  watchdog removes that class if the script fails to load, so the page can never
  be left blank. Without JavaScript the invitation renders fully, gate skipped.
- **Browser support** — current Chrome, Safari, Firefox and Edge. Uses CSS
  nesting-free syntax, custom properties, `clamp()` and IntersectionObserver.
