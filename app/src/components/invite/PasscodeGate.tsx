'use client';

import { useState } from 'react';
import '@/styles/passcode.css';

/**
 * Shown in place of the invitation when the couple has set a passcode.
 *
 * The passcode is never sent to the browser — the form posts it to
 * /api/invite-unlock, which compares it server-side and sets a cookie. A
 * wrong guess reveals nothing about the invitation.
 */
export function PasscodeGate({
  invitationId,
  names,
}: {
  invitationId: string;
  names: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);

    const value = new FormData(e.currentTarget).get('passcode');

    try {
      const res = await fetch('/api/invite-unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId, passcode: String(value ?? '') }),
      });

      if (res.ok) {
        // Re-request the page; the cookie is now set.
        window.location.reload();
        return;
      }
      const json = await res.json().catch(() => ({}));
      setError(json.error || 'That passcode did not work.');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pass">
      <form className="pass__card" onSubmit={handleSubmit}>
        <p className="pass__eyebrow">A private invitation</p>
        <h1 className="pass__names">{names}</h1>
        <p className="pass__hint">
          Enter the passcode the couple shared with you.
        </p>

        <label className="pass__field">
          <span className="sr-only">Passcode</span>
          <input
            name="passcode"
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Passcode"
            required
            autoFocus
          />
        </label>

        {error && <p className="pass__error" role="alert">{error}</p>}

        <button className="pass__btn" type="submit" disabled={busy}>
          {busy ? 'Checking…' : 'Open invitation'}
        </button>
      </form>
    </div>
  );
}
