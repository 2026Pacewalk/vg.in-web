import type { Metadata } from 'next';
import '@/styles/auth.css';
import { AuthShell } from '@/components/auth/AuthShell';
import { LocalPasswordNote, ResetLinkExpired, ResetPasswordForm } from '@/components/auth/PasswordForms';
import { useLocalDb } from '@/lib/supabase/config';
import { getUser } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Choose a new password',
  robots: { index: false },
};

/**
 * Reached from the reset email via /auth/callback, which has already turned
 * the link into a session. No session means the link was expired, reused, or
 * opened on another device.
 */
export default async function ResetPasswordPage() {
  if (useLocalDb) {
    return (
      <AuthShell>
        <LocalPasswordNote />
      </AuthShell>
    );
  }

  const user = await getUser();

  return (
    <AuthShell>
      {user ? <ResetPasswordForm email={user.email} /> : <ResetLinkExpired />}
    </AuthShell>
  );
}
