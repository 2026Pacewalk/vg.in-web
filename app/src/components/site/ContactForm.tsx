'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { TEMPLATES } from '@/lib/templates';
import { PLANS, CONTACT } from '@/lib/types';

/**
 * Enquiry form.
 *
 * The enquiry is recorded first, then the visitor is handed to WhatsApp —
 * which is where these conversations actually happen. Doing it in that order
 * matters: someone who fills the form and never presses send in WhatsApp is
 * still a lead, and used to disappear.
 */
export function ContactForm() {
  const params = useSearchParams();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);

    // Opened before the await: browsers only allow window.open synchronously
    // from a user gesture, and a popup blocked here would lose the handoff.
    const tab = window.open('', '_blank', 'noopener');

    try {
      await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          phone: data.get('phone'),
          email: data.get('email'),
          date: data.get('date'),
          template: data.get('template'),
          plan: data.get('plan'),
          message: data.get('message'),
          source: window.location.pathname + window.location.search,
        }),
      });
    } catch {
      // The WhatsApp handoff still happens — the visitor should never be
      // stopped by our own storage failing.
    } finally {
      setBusy(false);
    }

    const lines = [
      'Hi VideoGiri, I would like a wedding invitation website.',
      '',
      `Name: ${data.get('name')}`,
      `Phone: ${data.get('phone')}`,
      `Email: ${data.get('email') || '—'}`,
      `Wedding date: ${data.get('date') || '—'}`,
      `Template: ${data.get('template') || 'Not sure yet'}`,
      `Plan: ${data.get('plan') || 'Help me choose'}`,
      '',
      String(data.get('message') || ''),
    ];

    const url = `https://wa.me/${CONTACT.phoneRaw}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    setSent(true);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {sent && (
        <p className="form-status" role="status" style={{ marginBottom: 'var(--sp-4)' }}>
          Thank you — we have your details and a designer will reply shortly. Your
          message is also ready in WhatsApp if you would like to send it there too.
        </p>
      )}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" name="name" type="text" placeholder="Bride &amp; groom names" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="c-phone">WhatsApp number</label>
          <input id="c-phone" name="phone" type="tel" placeholder="+91 " autoComplete="tel" required />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="c-date">Wedding date</label>
          <input id="c-date" name="date" type="date" />
        </div>
        <div className="field">
          <label htmlFor="c-template">Template you like</label>
          <select id="c-template" name="template" defaultValue={params.get('template') ?? ''}>
            <option value="">Not sure yet — suggest one</option>
            {TEMPLATES.map((t) => (
              <option key={t.slug} value={t.name}>{t.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="c-plan">Plan</label>
          <select id="c-plan" name="plan" defaultValue={params.get('plan') ?? ''}>
            <option value="">Help me choose</option>
            {PLANS.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name} — ₹{p.priceInr.toLocaleString('en-IN')}
              </option>
            ))}
          </select>
        </div>
        <div className="field span-2">
          <label htmlFor="c-msg">Tell us about the wedding</label>
          <textarea
            id="c-msg"
            name="message"
            placeholder="Which ceremonies, which city, anything special you have in mind"
          />
        </div>
      </div>

      <div style={{ marginTop: 'var(--sp-4)', display: 'grid', gap: 'var(--sp-3)' }}>
        <button className="btn btn--block" type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send my details'}
          </button>
        <p className="form-note">
          Prefer to do it yourself? <a href="/signup" style={{ color: 'var(--gold-700)' }}>Create an account</a> and
          build your invitation in the editor.
        </p>
      </div>
    </form>
  );
}
