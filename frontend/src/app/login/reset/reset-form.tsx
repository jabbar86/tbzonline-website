'use client';

import { useActionState, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { resetPassword, type AuthState } from '@/app/actions/auth';
import { PasswordField } from '@/components/password-field';

const initial: AuthState = {};

export function ResetForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(resetPassword, initial);
  const [accessToken, setAccessToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const mismatch = confirm.length > 0 && password !== confirm;

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    setAccessToken(hash.get('access_token') ?? '');
  }, []);

  return (
    <form action={action} className="mt-8 flex flex-col gap-4" noValidate>
      <input type="hidden" name="token" value={params.get('token') ?? ''} />
      {accessToken ? (
        <input type="hidden" name="accessToken" value={accessToken} />
      ) : null}
      <PasswordField
        id="password"
        name="password"
        label="New password"
        error={state.fieldErrors?.password}
        showRules
        onValueChange={setPassword}
      />
      <PasswordField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm password"
        error={
          mismatch
            ? 'Passwords do not match'
            : state.fieldErrors?.confirmPassword
        }
        onValueChange={setConfirm}
      />
      {state.error ? <p className="text-sm text-red-700">{state.error}</p> : null}
      {state.message ? (
        <p className="text-sm text-ink-soft">{state.message}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="h-12 bg-ink text-xs tracking-widest text-white uppercase"
      >
        {pending ? 'Updating…' : 'Update password'}
      </button>
    </form>
  );
}
