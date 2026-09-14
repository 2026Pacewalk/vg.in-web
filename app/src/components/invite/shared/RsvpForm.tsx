'use client';

import { useState } from 'react';
import type { EventItem } from '@/lib/types';
import { useT } from './LangContext';

interface RsvpFormProps {
  /** Omitted on template previews, where responses are not stored. */
  invitationId?: string;
  /** Which guest segment this response came through, if any. */
  groupId?: string;
  events: EventItem[];
  deadline: string;
  /**
   * BEM block name for this template, e.g. "tb-rsvp". Every element class is
   * derived from it (`tb-rsvp__field`, `tb-rsvp__chip`…) so each template
   * styles the form entirely in its own idiom.
   */
  block: string;
  /** Submit label — templates use their own voice. */
  submitLabel?: string;
  /**
   * Mark each line of the form for the scroll reveal, so it fills in one field
   * at a time as the guest scrolls down it. Off unless a template asks.
   */
  reveal?: boolean;
}

/**
 * The RSVP form is shared because the behaviour is identical everywhere:
 * validate, POST, confirm. Appearance is entirely up to the template's CSS.
 */
export function RsvpForm({
  invitationId,
  groupId,
  events,
  deadline,
  block,
  submitLabel,
  reveal,
}: RsvpFormProps) {
  const t = useT();
  // Resolved after the hook, so the fallback follows the chosen language.
  const submit = submitLabel ?? t('Send our RSVP');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const e = (name: string) => `${block}__${name}`;
  const rv = reveal ? 'field' : undefined;
  const isDemo = !invitationId;

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError(null);

    const form = ev.currentTarget;
    const data = new FormData(form);

    const name = String(data.get('name') ?? '').trim();
    const attending = String(data.get('attending') ?? 'yes');
    const first = name.split(/\s+/)[0] || 'friend';

    if (!name) {
      setError('Please tell us your name.');
      return;
    }

    const email = String(data.get('email') ?? '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t('Please enter a valid email address.'));
      return;
    }

    const confirmation =
      attending === 'yes'
        ? `Thank you, ${first}. Your seat is saved — we cannot wait to celebrate with you.`
        : `Thank you for letting us know, ${first}. You will be dearly missed.`;

    if (isDemo) {
      setStatus(`${confirmation} (This is a preview — responses are not saved.)`);
      form.reset();
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId,
          groupId,
          name,
          phone: String(data.get('phone') ?? ''),
          email,
          attending,
          guests: Number(data.get('guests') ?? 1),
          events: data.getAll('events').map(String),
          message: String(data.get('message') ?? ''),
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not send your RSVP.');

      setStatus(confirmation);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={block} onSubmit={handleSubmit} noValidate>
      {status && <p className={e('status')} role="status">{status}</p>}
      {error && <p className={e('error')} role="alert">{error}</p>}

      <div className={e('grid')}>
        <p className={e('field')} data-reveal={rv}>
          <label htmlFor="rsvp-name">{t('Full name')}</label>
          <input id="rsvp-name" name="name" type="text" placeholder={t('Your name')} autoComplete="name" required />
        </p>
        <p className={e('field')} data-reveal={rv}>
          <label htmlFor="rsvp-phone">{t('Phone number')}</label>
          <input id="rsvp-phone" name="phone" type="tel" placeholder="+91 " autoComplete="tel" />
        </p>
        <p className={e('field')} data-reveal={rv}>
          <label htmlFor="rsvp-email">{t('Email (optional)')}</label>
          <input
            id="rsvp-email"
            name="email"
            type="email"
            inputMode="email"
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
          />
        </p>
        <p className={e('field')} data-reveal={rv}>
          <label htmlFor="rsvp-attending">{t('Will you attend?')}</label>
          <select id="rsvp-attending" name="attending" defaultValue="yes">
            <option value="yes">{t('Joyfully accept')}</option>
            <option value="no">{t('Regretfully decline')}</option>
          </select>
        </p>
        <p className={e('field')} data-reveal={rv}>
          <label htmlFor="rsvp-guests">{t('Number of guests')}</label>
          <select id="rsvp-guests" name="guests" defaultValue="1">
            {['1', '2', '3', '4', '5', '6'].map((n) => (
              <option key={n} value={n}>{n === '6' ? '6 or more' : n}</option>
            ))}
          </select>
        </p>
      </div>

      {events.length > 0 && (
        <fieldset className={e('events')} data-reveal={rv}>
          <legend>{t('Which ceremonies will you join?')}</legend>
          <div className={e('chips')}>
            {events.map((item) => (
              <label className={e('chip')} key={item.name}>
                <input type="checkbox" name="events" value={item.name} />
                <span>{item.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <p className={`${e('field')} ${e('field--wide')}`} data-reveal={rv}>
        <label htmlFor="rsvp-msg">{t('A message for the couple')}</label>
        <textarea id="rsvp-msg" name="message" placeholder={t('Blessings, wishes, or a song request')} />
      </p>

      <button className={e('submit')} type="submit" disabled={busy} data-reveal={rv}>
        {busy ? t('Sending…') : submit}
      </button>

      <p className={e('note')} data-reveal={rv}>
        {t('Kindly respond by')} {deadline}.
      </p>
    </form>
  );
}
