'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { PhotoField } from '@/components/app/PhotoField';
import { LANGUAGES, type Lang } from '@/lib/i18n';
import { UpgradeButton } from '@/components/app/UpgradeButton';
import { MusicPicker } from '@/components/app/MusicPicker';
import { GuestInfoFields } from '@/components/app/editor/GuestInfoFields';
import { type MusicTrackRow } from '@/lib/types';
import { ROYAL_EXTRAS, limitsFor, planName, type Offer } from '@/lib/plans';
import { OCCASION_COPY, displayNames, occasionOf, shareLine } from '@/lib/occasions';
import { OPTIONAL_SECTIONS } from '@/components/invite/shared/useSections';
import { saveInvitation, setStatus, setRsvpOpen, setSlug } from '@/lib/actions/invitations';
import type { EventItem, InviteContent, InviteStatus } from '@/lib/types';

const EVENT_ICONS = [
  ['i-leaf', 'Leaf (Mehendi)'],
  ['i-sun', 'Sun (Haldi)'],
  ['i-music', 'Music (Sangeet)'],
  ['i-rings', 'Rings (Wedding)'],
  ['i-glass', 'Glass (Reception)'],
  ['i-elephant', 'Elephant (Vidaai)'],
  ['i-book', 'Book (Path / Nikah)'],
  ['i-bell', 'Bell (Temple)'],
];

const ESSENTIAL_ICONS = [
  ['i-dress', 'Dress code'],
  ['i-map', 'Venue'],
  ['i-bed', 'Stay'],
  ['i-hash', 'Hashtag'],
  ['i-clock', 'Timing'],
  ['i-globe', 'Travel'],
];

interface Props {
  id: string;
  slug: string;
  status: InviteStatus;
  rsvpOpen: boolean;
  templateName: string;
  siteUrl: string;
  initial: InviteContent;
  /** True once an order for this invitation is paid. */
  paid: boolean;
  /** Plan currently on the invitation — the limits the editor applies. */
  plan: string;
  /** What this invitation can buy now, priced server-side. Empty when nothing is left to buy. */
  offers: Offer[];
  /** The studio-curated tracks a couple can choose from. */
  music: MusicTrackRow[];
}

export function InviteEditor({
  id,
  slug: initialSlug,
  status: initialStatus,
  rsvpOpen: initialRsvpOpen,
  templateName,
  siteUrl,
  initial,
  paid,
  plan,
  offers,
  music,
}: Props) {
  const [content, setContent] = useState<InviteContent>(initial);
  const [slug, setSlugState] = useState(initialSlug);
  const [status, setStatusState] = useState<InviteStatus>(initialStatus);
  const limits = limitsFor(plan);
  const atEventLimit = content.events.length >= limits.maxEvents;
  const upgradeOffer = offers.find((o) => o.plan === 'royal');
  // Labels follow what the invitation is for: "Birthday star’s name", not "Partner’s name".
  const occasion = occasionOf(content);
  const copy = OCCASION_COPY[occasion];
  const [rsvpOpen, setRsvpOpenState] = useState(initialRsvpOpen);

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();

  const publicUrl = `${siteUrl}/i/${slug}`;

  // --- helpers ------------------------------------------------------------
  const patch = (fields: Partial<InviteContent>) => {
    setContent((c) => ({ ...c, ...fields }));
    setDirty(true);
    setMessage(null);
  };

  const patchEvent = (i: number, fields: Partial<EventItem>) => {
    setContent((c) => {
      const events = [...c.events];
      events[i] = { ...events[i], ...fields };
      return { ...c, events };
    });
    setDirty(true);
  };

  const addEvent = () => {
    if (content.events.length >= limits.maxEvents) return;
    patch({
      events: [
        ...content.events,
        { icon: 'i-rings', name: 'New ceremony', when: 'Day 00 Month · 0:00 PM', venue: 'Venue name', desc: '' },
      ],
    });
  };

  const removeEvent = (i: number) =>
    patch({ events: content.events.filter((_, idx) => idx !== i) });

  const moveEvent = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= content.events.length) return;
    const events = [...content.events];
    [events[i], events[j]] = [events[j], events[i]];
    patch({ events });
  };

  const patchGallery = (i: number, caption: string) => {
    const gallery = [...content.gallery];
    gallery[i] = caption;
    patch({ gallery });
  };

  const patchPhoto = (i: number, url: string | null) => {
    const photos = [...(content.photos ?? [])];
    photos[i] = url;
    patch({ photos });
  };

  const patchEssential = (i: number, fields: Partial<{ icon: string; title: string; text: string }>) => {
    const essentials = [...content.essentials];
    essentials[i] = { ...essentials[i], ...fields };
    patch({ essentials });
  };

  // --- actions ------------------------------------------------------------
  const save = () =>
    startTransition(async () => {
      setError(null);
      const res = await saveInvitation(id, content);
      if (res.ok) {
        setDirty(false);
        setMessage('Saved.');
      } else {
        setError(res.error);
      }
    });

  const publish = (next: InviteStatus) =>
    startTransition(async () => {
      setError(null);
      if (dirty) {
        const saved = await saveInvitation(id, content);
        if (!saved.ok) {
          setError(saved.error);
          return;
        }
        setDirty(false);
      }
      const res = await setStatus(id, next);
      if (res.ok) {
        setStatusState(next);
        setMessage(next === 'published' ? 'Published — your link is live.' : 'Moved back to draft.');
      } else {
        setError(res.error);
      }
    });

  const toggleRsvp = (open: boolean) =>
    startTransition(async () => {
      const res = await setRsvpOpen(id, open);
      if (res.ok) setRsvpOpenState(open);
      else setError(res.error);
    });

  const saveSlug = () =>
    startTransition(async () => {
      setError(null);
      const res = await setSlug(id, slug);
      if (res.ok) setMessage('Link updated.');
      else setError(res.error);
    });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setMessage('Link copied.');
    } catch {
      setError('Could not copy — please select and copy the link manually.');
    }
  };

  return (
    <>
      <div className="app-head">
        <div>
          <h1>{displayNames(content)}</h1>
          <p>
            {templateName} · <span className={`badge badge--${status}`}>{status}</span>
          </p>
        </div>
        <div className="row-actions">
          <Link className="btn btn--ghost btn--sm" href="/dashboard">
            <Icon name="i-back" width={14} height={14} />
            All invitations
          </Link>
          <Link className="btn btn--ghost btn--sm" href={`/dashboard/invites/${id}/guests`}>
            Guest segments
          </Link>
          <Link className="btn btn--ghost btn--sm" href={`/dashboard/invites/${id}/rsvps`}>
            RSVPs
          </Link>
        </div>
      </div>

      {message && <p className="form-status" style={{ marginBottom: 'var(--sp-4)' }}>{message}</p>}
      {error && <p className="form-error" style={{ marginBottom: 'var(--sp-4)' }}>{error}</p>}

      <div className="editor-grid">
        {/* ================= LEFT: content ================= */}
        <div>
          {/* --- Music --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Music</h2>
              <p>
                Plays once a guest opens the invitation, never before, and the
                floating button always mutes it.
              </p>
            </div>
            <MusicPicker
              invitationId={id}
              library={music}
              url={content.musicUrl}
              title={content.musicTitle}
              onChange={(m) => patch(m)}
            />
          </section>

          {/* --- Sections --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Sections</h2>
              <p>
                Switch off anything that does not apply. Order is fixed — each design
                is built around its own sequence.
              </p>
            </div>
            <div className="sec-toggles">
              {OPTIONAL_SECTIONS.map(([key, label, hint]) => {
                const on = !(content.hidden ?? []).includes(key);
                return (
                  <label className="sec-toggle" key={key}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={(e) => {
                        const hidden = new Set(content.hidden ?? []);
                        if (e.target.checked) hidden.delete(key);
                        else hidden.add(key);
                        patch({ hidden: [...hidden] });
                      }}
                    />
                    <span className="toggle__track" />
                    <span className="sec-toggle__text">
                      <strong>{label}</strong>
                      <span>{hint}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* --- Language --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Language</h2>
              <p>
                Changes the wording your guests see — the RSVP form, headings and
                buttons. Names, venue and your own writing stay exactly as you type
                them here.
              </p>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="lang">Invitation language</label>
                <select
                  id="lang"
                  value={content.lang ?? 'en'}
                  onChange={(e) => patch({ lang: e.target.value as Lang })}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native}
                      {l.code === 'en' ? '' : ` — ${l.name}`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="lang2">Second language (optional)</label>
                <select
                  id="lang2"
                  value={content.lang2 ?? ''}
                  onChange={(e) =>
                    patch({ lang2: e.target.value ? (e.target.value as Lang) : undefined })
                  }
                >
                  <option value="">None</option>
                  {LANGUAGES.filter((l) => l.code !== (content.lang ?? 'en')).map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native}
                      {l.code === 'en' ? '' : ` — ${l.name}`}
                    </option>
                  ))}
                </select>
                <p className="field__hint">
                  Guests get a small switch to move between the two — useful when
                  one link goes to family and colleagues alike.
                </p>
              </div>
            </div>
          </section>

          {/* --- The couple --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>{copy.peopleHeading}</h2>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="a">{copy.nameLabels[0]}</label>
                <input id="a" value={content.a} onChange={(e) => patch({ a: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="b">{copy.nameLabels[1]}</label>
                <input id="b" value={content.b} onChange={(e) => patch({ b: e.target.value })} />
              </div>
              {occasion === 'birthday' && (
                <div className="field">
                  <label htmlFor="age">Age being celebrated</label>
                  <input
                    id="age"
                    value={content.age ?? ''}
                    onChange={(e) => patch({ age: e.target.value || undefined })}
                    placeholder="1st"
                  />
                </div>
              )}
              {occasion === 'anniversary' && (
                <div className="field">
                  <label htmlFor="years">Years together</label>
                  <input
                    id="years"
                    value={content.years ?? ''}
                    onChange={(e) => patch({ years: e.target.value || undefined })}
                    placeholder="25"
                  />
                </div>
              )}
              <div className="field">
                <label htmlFor="human">{copy.dateLabel}</label>
                <input
                  id="human"
                  value={content.human}
                  onChange={(e) => patch({ human: e.target.value })}
                  placeholder="Monday, 14 December 2026"
                />
              </div>
              <div className="field">
                <label htmlFor="iso">Countdown target</label>
                <input
                  id="iso"
                  value={content.iso}
                  onChange={(e) => patch({ iso: e.target.value })}
                  placeholder="2026-12-14T18:30:00+05:30"
                />
              </div>
              <div className="field">
                <label htmlFor="stamp">Footer date</label>
                <input
                  id="stamp"
                  value={content.stamp}
                  onChange={(e) => patch({ stamp: e.target.value })}
                  placeholder="14 · DECEMBER · 2026"
                />
              </div>
              <div className="field span-2">
                <label htmlFor="invite">Invitation line</label>
                <input
                  id="invite"
                  value={content.invite ?? ''}
                  onChange={(e) => patch({ invite: e.target.value || undefined })}
                  placeholder="request the pleasure of your company"
                />
                <p className="field__hint">
                  Sits under your names, between two gold rules. Leave blank for
                  the traditional wording.
                </p>
              </div>
              <div className="field">
                <label htmlFor="hashtag">Hashtag</label>
                <input
                  id="hashtag"
                  value={content.hashtag}
                  onChange={(e) => patch({ hashtag: e.target.value })}
                />
              </div>
            </div>
            <p className="hint" style={{ marginTop: 'var(--sp-3)' }}>
              The countdown target must include a timezone offset — <code>+05:30</code> for India.
            </p>
          </section>

          {/* --- Venue --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Venue</h2>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="venue">Venue name</label>
                <input id="venue" value={content.venue} onChange={(e) => patch({ venue: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="city">City</label>
                <input id="city" value={content.city} onChange={(e) => patch({ city: e.target.value })} />
              </div>
              <div className="field span-2">
                <label htmlFor="venueFull">Full address</label>
                <input
                  id="venueFull"
                  value={content.venueFull}
                  onChange={(e) => patch({ venueFull: e.target.value })}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="maps">Google Maps search text</label>
                <input
                  id="maps"
                  value={content.maps}
                  onChange={(e) => patch({ maps: e.target.value })}
                  placeholder="Maharaja Palace Lake Pichola Road Udaipur"
                />
              </div>
            </div>
          </section>

          {/* --- Ceremonies --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Ceremonies</h2>
              <button className="btn-icon" type="button" onClick={addEvent} disabled={atEventLimit}>
                <Icon name="i-plus" />
                Add ceremony
              </button>
            </div>

            {atEventLimit && (
              <p className="hint" style={{ marginBottom: 'var(--sp-3)' }}>
                {content.events.length > limits.maxEvents
                  ? `${planName(plan)} includes ${limits.maxEvents} ceremonies. This invitation has ${content.events.length} — they are all kept, but no more can be added. `
                  : `${planName(plan)} includes up to ${limits.maxEvents} ceremonies. `}
                Royal allows unlimited ceremonies — <a href="#purchase">upgrade</a>.
              </p>
            )}

            <div style={{ display: 'grid', gap: 'var(--sp-3)' }}>
              {content.events.map((ev, i) => (
                <div className="repeat-item" key={i}>
                  <div className="repeat-item__head">
                    <span className="repeat-item__title">
                      {i + 1}. {ev.name || 'Untitled'}
                    </span>
                    <div className="row-actions">
                      <button
                        className="btn-icon"
                        type="button"
                        onClick={() => moveEvent(i, -1)}
                        disabled={i === 0}
                        aria-label="Move up"
                      >
                        ↑
                      </button>
                      <button
                        className="btn-icon"
                        type="button"
                        onClick={() => moveEvent(i, 1)}
                        disabled={i === content.events.length - 1}
                        aria-label="Move down"
                      >
                        ↓
                      </button>
                      <button
                        className="btn-icon btn-icon--danger"
                        type="button"
                        onClick={() => removeEvent(i)}
                        aria-label="Remove ceremony"
                      >
                        <Icon name="i-trash" />
                      </button>
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="field">
                      <label>Name</label>
                      <input value={ev.name} onChange={(e) => patchEvent(i, { name: e.target.value })} />
                    </div>
                    <div className="field">
                      <label>When</label>
                      <input
                        value={ev.when}
                        onChange={(e) => patchEvent(i, { when: e.target.value })}
                        placeholder="Sat 12 Dec · 4:00 PM"
                      />
                    </div>
                    <div className="field">
                      <label>Venue</label>
                      <input value={ev.venue} onChange={(e) => patchEvent(i, { venue: e.target.value })} />
                    </div>
                    <div className="field">
                      <label>Icon</label>
                      <select value={ev.icon} onChange={(e) => patchEvent(i, { icon: e.target.value })}>
                        {EVENT_ICONS.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field span-2">
                      <label>Description</label>
                      <textarea
                        value={ev.desc}
                        onChange={(e) => patchEvent(i, { desc: e.target.value })}
                        style={{ minHeight: 76 }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {content.events.length === 0 && (
                <p className="hint">No ceremonies yet. Add the first one above.</p>
              )}
            </div>
          </section>

          {/* --- Story --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Your story</h2>
            </div>
            <div className="field">
              <label htmlFor="story">How you met</label>
              <textarea
                id="story"
                value={content.story}
                onChange={(e) => patch({ story: e.target.value })}
                style={{ minHeight: 160 }}
              />
            </div>
          </section>

          {/* --- Gallery --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Gallery</h2>
              <p>Six tiles. Drop a photo on any tile — we resize and optimise it for mobile.</p>
            </div>
            <div style={{ display: 'grid', gap: 'var(--sp-3)' }}>
              {content.gallery.map((caption, i) => (
                <div className="form-grid" key={i}>
                  <div className="field">
                    <label>Caption {i + 1}</label>
                    <input value={caption} onChange={(e) => patchGallery(i, e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Photo</label>
                    <PhotoField
                      invitationId={id}
                      slot={i}
                      value={content.photos?.[i] ?? null}
                      onChange={(url) => patchPhoto(i, url)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* --- Essentials --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>Guest essentials</h2>
            </div>
            <div style={{ display: 'grid', gap: 'var(--sp-3)' }}>
              {content.essentials.map((card, i) => (
                <div className="repeat-item" key={i}>
                  <div className="form-grid">
                    <div className="field">
                      <label>Title</label>
                      <input value={card.title} onChange={(e) => patchEssential(i, { title: e.target.value })} />
                    </div>
                    <div className="field">
                      <label>Icon</label>
                      <select value={card.icon} onChange={(e) => patchEssential(i, { icon: e.target.value })}>
                        {ESSENTIAL_ICONS.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field span-2">
                      <label>Text</label>
                      <textarea
                        value={card.text}
                        onChange={(e) => patchEssential(i, { text: e.target.value })}
                        style={{ minHeight: 76 }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <GuestInfoFields content={content} patch={patch} />

          {/* --- RSVP --- */}
          <section className="panel">
            <div className="panel__head">
              <h2>RSVP</h2>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="deadline">Respond-by date (as shown)</label>
                <input
                  id="deadline"
                  value={content.deadline}
                  onChange={(e) => patch({ deadline: e.target.value })}
                  placeholder="15 November 2026"
                />
              </div>
              <div className="field">
                <label>Accepting responses</label>
                <label className="toggle" style={{ minHeight: 52 }}>
                  <input
                    type="checkbox"
                    checked={rsvpOpen}
                    onChange={(e) => toggleRsvp(e.target.checked)}
                  />
                  <span className="toggle__track" />
                  {rsvpOpen ? 'Open' : 'Closed'}
                </label>
              </div>
              <div className="field">
                <label>Email me each response</label>
                <label className="toggle" style={{ minHeight: 52 }}>
                  <input
                    type="checkbox"
                    checked={content.notifyRsvp !== false}
                    onChange={(e) => patch({ notifyRsvp: e.target.checked })}
                  />
                  <span className="toggle__track" />
                  {content.notifyRsvp !== false ? 'On' : 'Off'}
                </label>
                <p className="field__hint">
                  Sent to your account email as replies arrive, with a WhatsApp
                  link to answer the guest directly.
                </p>
              </div>
            </div>
          </section>

          {/* --- Save bar --- */}
          <div className="save-bar">
            <span className="hint">
              {dirty ? 'You have unsaved changes.' : 'All changes saved.'}
            </span>
            <div className="row-actions">
              <button className="btn btn--sm" type="button" onClick={save} disabled={pending || !dirty}>
                {pending ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>

        {/* ================= RIGHT: publishing ================= */}
        <aside className="editor-aside">
          <section className="panel" id="purchase">
            <div className="panel__head">
              <h2>Publish</h2>
            </div>

            <p className="hint" style={{ marginBottom: 'var(--sp-3)' }}>
              {status === 'published'
                ? 'Your invitation is live. Anyone with the link can open it.'
                : 'Only you can see this invitation while it is a draft.'}
            </p>

            {status === 'published' ? (
              <div style={{ display: 'grid', gap: 'var(--sp-2)' }}>
                <a className="btn btn--block btn--sm" href={`/i/${slug}`} target="_blank" rel="noopener noreferrer">
                  <Icon name="i-eye" width={14} height={14} />
                  View live invitation
                </a>
                <button className="btn btn--ghost btn--block btn--sm" type="button" onClick={copyLink}>
                  <Icon name="i-copy" width={14} height={14} />
                  Copy link
                </button>
                <a
                  className="btn btn--ghost btn--block btn--sm"
                  href={`https://wa.me/?text=${encodeURIComponent(
                    shareLine(content, publicUrl),
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="i-whatsapp" width={14} height={14} />
                  Share on WhatsApp
                </a>
                <button
                  className="btn btn--ghost btn--block btn--sm"
                  type="button"
                  onClick={() => publish('draft')}
                  disabled={pending}
                >
                  Unpublish
                </button>
              </div>
            ) : paid ? (
              <button
                className="btn btn--gold btn--block"
                type="button"
                onClick={() => publish('published')}
                disabled={pending}
              >
                {pending ? 'Publishing…' : 'Publish invitation'}
              </button>
            ) : (
              <div style={{ display: 'grid', gap: 'var(--sp-2)' }}>
                {offers.map((o) => (
                  <UpgradeButton
                    key={o.plan}
                    invitationId={id}
                    plan={o.plan}
                    planName={o.planName}
                    amountInr={o.amountInr}
                    variant={o.plan === 'royal' ? 'btn--primary' : 'btn--ghost'}
                    couple={`${content.a} & ${content.b}`}
                  />
                ))}
                {offers.length === 0 && (
                  <p className="hint">
                    This design is not available to buy online. <Link href="/contact">Contact us</Link> to publish it.
                  </p>
                )}
                {upgradeOffer && offers.length > 1 && (
                  <div className="hint">
                    <strong>Royal adds:</strong>
                    <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                      {ROYAL_EXTRAS.map((x) => <li key={x}>{x}</li>)}
                    </ul>
                  </div>
                )}
                <p className="field__hint">
                  Building, editing and previewing are free. Payment is only for
                  going live — so you see exactly what you are buying first.
                </p>
              </div>
            )}

            {/* Paid on Signature: the only thing left to buy is Royal, for the difference. */}
            {paid && upgradeOffer && (
              <div style={{ display: 'grid', gap: 'var(--sp-2)', marginTop: 'var(--sp-3)' }}>
                <UpgradeButton
                  invitationId={id}
                  plan={upgradeOffer.plan}
                  planName={upgradeOffer.planName}
                  amountInr={upgradeOffer.amountInr}
                  variant="btn--ghost btn--block"
                  label={`Upgrade to Royal — pay ₹${upgradeOffer.amountInr.toLocaleString('en-IN')} more`}
                  couple={`${content.a} & ${content.b}`}
                />
                <p className="field__hint">{ROYAL_EXTRAS.join(' · ')}</p>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Your link</h2>
            </div>
            <div className="field">
              <label htmlFor="slug">Address</label>
              <input
                id="slug"
                value={slug}
                onChange={(e) => setSlugState(e.target.value)}
                onBlur={saveSlug}
              />
            </div>
            <p className="hint" style={{ marginTop: 'var(--sp-2)' }}>
              {publicUrl}
            </p>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Preview</h2>
            </div>
            <p className="hint" style={{ marginBottom: 'var(--sp-3)' }}>
              Save first, then open the live invitation in a new tab to see your changes exactly
              as guests will.
            </p>
            <a
              className="btn btn--ghost btn--block btn--sm"
              href={`/i/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open preview
            </a>
            {status !== 'published' && (
              <p className="hint" style={{ marginTop: 'var(--sp-2)' }}>
                Drafts are not publicly reachable — publish to open this link.
              </p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
