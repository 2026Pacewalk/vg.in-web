'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

type Mode = 'login' | 'signup';

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  // /auth/callback sends people here with ?error=auth when an email link
  // (confirmation or password reset) has expired or was already used.
  const [error, setError] = useState<string | null>(
    params.get('error') === 'auth' ? 'That link has expired or was already used. Please try again.' : null,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSignup = mode === 'signup';
  const next = params.get('next') || '/dashboard';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const supabase = createClient();
    if (!supabase) {
      setError('Sign-in is not configured yet. Add your Supabase keys — see /setup.');
      return;
    }

    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    const password = String(data.get('password') ?? '');

    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (isSignup && password.length < 8) {
      setError('Please choose a password of at least 8 characters.');
      return;
    }

    setBusy(true);
    try {
      if (isSignup) {
        const { data: result, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: String(data.get('full_name') ?? '').trim(),
              phone: String(data.get('phone') ?? '').trim(),
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });
        if (signUpError) throw signUpError;

        // With email confirmation on, there is no session yet.
        if (!result.session) {
          setNotice('Check your inbox — we have sent you a link to confirm your email.');
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }

      router.push(next);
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
        <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p>
          {isSignup
            ? 'Build your invitation, preview it in full, and pay only when you publish.'
            : 'Sign in to edit your invitation and see who has responded.'}
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="form-status" role="status">{notice}</p>}

        {isSignup && (
          <>
            <div className="field">
              <label htmlFor="full_name">Your names</label>
              <input id="full_name" name="full_name" type="text" placeholder="Siya &amp; Kabir" autoComplete="name" />
            </div>
            <div className="field">
              <label htmlFor="phone">WhatsApp number</label>
              <input id="phone" name="phone" type="tel" placeholder="+91 " autoComplete="tel" />
            </div>
          </>
        )}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
          />
          {!isSignup && (
            <Link className="auth-forgot" href="/forgot-password">Forgot password?</Link>
          )}
        </div>

        <button className="btn btn--block" type="submit" disabled={busy}>
          {busy ? 'Just a moment…' : isSignup ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="auth-alt">
        {isSignup ? (
          <>Already have an account? <Link href="/login">Sign in</Link></>
        ) : (
          <>New to VideoGiri? <Link href="/signup">Create an account</Link></>
        )}
      </p>
    </>
  );
}
