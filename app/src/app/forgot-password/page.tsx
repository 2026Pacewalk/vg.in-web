import type { Metadata } from 'next';
import '@/styles/auth.css';
import { AuthShell } from '@/components/auth/AuthShell';
import { ForgotPasswordForm, LocalPasswordNote } from '@/components/auth/PasswordForms';
import { useLocalDb } from '@/lib/supabase/config';

export const metadata: Metadata = {
  title: 'Forgot password',
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      {useLocalDb ? <LocalPasswordNote /> : <ForgotPasswordForm />}
    </AuthShell>
  );
}
