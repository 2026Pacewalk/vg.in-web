'use client';

import { useState } from 'react';

const PROFESSIONS = [
  'Wedding or event planner',
  'Photographer or videographer',
  'Makeup artist',
  'Venue or banquet hall',
  'Decorator',
  'Content creator',
  'Card printer or gift shop',
  'Other',
];

/**
 * Affiliate application. Stored as an ordinary enquiry with source
 * 'affiliate', so it lands in /admin/enquiries beside every other lead. The
 * enquiry table has no columns for the extra fields, so they travel in the
 * message.
 */
export function AffiliateForm() {
  const [status, setStatus] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? '').trim();

    if (!get('name') || !get('phone')) {
      setError('Please leave your name and WhatsApp number.');
      return;
    }

    const message = [
      `Profession: ${get('profession') || '—'}`,
      `City: ${get('city') || '—'}`,
      `Website / Instagram: ${get('link') || '—'}`,
      '',
      get('message'),
    ].join('\n').trim();

    setStatus('busy');
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: get('name'),
          phone: get('phone'),
          email: get('email'),
          message,
          source: 'affiliate',
        }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || 'Could not send your application.');
      }
      setStatus('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your application.');
      setStatus('idle');
    }
  }

  if (status === 'sent') {
    return (
      <p className="form-status" role="status">
        Thank you — your application is with us. Someone from the team will be in touch on WhatsApp.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <p className="form-error" role="alert" style={{ marginBottom: 'var(--sp-4)' }}>{error}</p>}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="a-name">Your name</label>
          <input id="a-name" name="name" type="text" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="a-phone">WhatsApp number</label>
          <input id="a-phone" name="phone" type="tel" placeholder="+91 " autoComplete="tel" required />
        </div>
        <div className="field">
          <label htmlFor="a-email">Email</label>
          <input id="a-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="a-city">City</label>
          <input id="a-city" name="city" type="text" autoComplete="address-level2" />
        </div>
        <div className="field">
          <label htmlFor="a-profession">What you do</label>
          <select id="a-profession" name="profession" defaultValue="">
            <option value="">Choose one</option>
            {PROFESSIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="a-link">Website or Instagram</label>
          <input id="a-link" name="link" type="text" placeholder="@yourstudio" />
        </div>
        <div className="field span-2">
          <label htmlFor="a-msg">How would you introduce couples to us?</label>
          <textarea id="a-msg" name="message" placeholder="The kind of clients you work with, and roughly how many events a year" />
        </div>
      </div>

      <div style={{ marginTop: 'var(--sp-4)' }}>
        <button className="btn btn--block" type="submit" disabled={status === 'busy'}>
          {status === 'busy' ? 'Sending…' : 'Apply to join'}
        </button>
      </div>
    </form>
  );
}
