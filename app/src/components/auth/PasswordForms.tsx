'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

/**
 * Forgot / reset password, Supabase only.
 *
 * The email link goes through /auth/callback, which exchanges the code for a
 * session and continues to /reset-password — the same path the signup
 * confirmation uses. The code verifier lives in this browser, so the link has
 * to be opened on the device that asked for it.
 */

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError('Sign-in is not configured yet. Add your Supabase keys — see /setup.');
      return;
    }

    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim();
    if (!email) {
      setError('Please enter the email you signed up with.');
      return;
    }

    setBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/reset-password')}`,
      });
      if (resetError) throw resetError;
      setSentTo(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="auth-card__head">
        <h1>Forgot your password?</h1>
        <p>Enter the email on your account and we will send you a link to choose a new one.</p>
      </div>

      {sentTo ? (
        // Worded the same whether or not the account exists, so the form
        // cannot be used to find out who has one.
        <p className="form-status" role="status">
          If there is an account for {sentTo}, a reset link is on its way. Open it on this device — it
          expires after a short while.
        </p>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          </div>
          <button className="btn btn--block" type="submit" disabled={busy}>
            {busy ? 'Just a moment…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="auth-alt">
        Remembered it? <Link href="/login">Back to sign in</Link>
      </p>
    </>
  );
}

export function ResetPasswordForm({ email }: { email?: string | null }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError('Sign-in is not configured yet. Add your Supabase keys — see /setup.');
      return;
    }

    const data = new FormData(e.currentTarget);
    const password = String(data.get('password') ?? '');
    const confirm = String(data.get('confirm') ?? '');

    // Same minimum as signup.
    if (password.length < 8) {
      setError('Please choose a password of at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setDone(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="auth-card__head">
        <h1>Choose a new password</h1>
        <p>{email ? <>For {email}. </> : null}Use at least 8 characters.</p>
      </div>

      {done ? (
        <>
          <p className="form-status" role="status">Your password has been changed.</p>
          <Link className="btn btn--block" href="/dashboard" style={{ marginTop: 'var(--sp-4)' }}>
            Go to my dashboard
          </Link>
        </>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="field">
            <label htmlFor="password">New password</label>
            <input id="password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" required />
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm new password</label>
            <input id="confirm" name="confirm" type="password" placeholder="Type it again" autoComplete="new-password" required />
          </div>
          <button className="btn btn--block" type="submit" disabled={busy}>
            {busy ? 'Just a moment…' : 'Save new password'}
          </button>
        </form>
      )}
    </>
  );
}

/** Shown when /reset-password is opened without a valid session. */
export function ResetLinkExpired() {
  return (
    <>
      <div className="auth-card__head">
        <h1>This link has expired</h1>
        <p>Reset links work once, for a short while, on the device that asked for them.</p>
      </div>
      <Link className="btn btn--block" href="/forgot-password">Send me a new link</Link>
      <p className="auth-alt">
        <Link href="/login">Back to sign in</Link>
      </p>
    </>
  );
}

/**
 * The local JSON database has no email, so there is nothing to send. An admin
 * resets the password on the server with scripts/set-local-password.mjs.
 */
export function LocalPasswordNote() {
  return (
    <>
      <div className="auth-card__head">
        <h1>Forgot your password?</h1>
        <p>No problem — it just cannot be reset by email on this installation.</p>
      </div>
      <p className="form-status" role="status">
        Ask the site administrator to set a new password for you. It takes them a minute, and you can sign in
        straight away afterwards.
      </p>
      <p className="auth-alt">
        <Link href="/login">Back to sign in</Link>
      </p>
    </>
  );
}
