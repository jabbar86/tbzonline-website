'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { register, type AuthState } from '@/app/actions/auth';
import { PasswordField } from '@/components/password-field';
import { Turnstile } from '@/components/turnstile';
import { TrackEvent } from '@/components/track-event';

const initial: AuthState = {};

export function RegisterForm({ defaultEmail = '' }: { defaultEmail?: string }) {
  const [state, action, pending] = useActionState(register, initial);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const mismatch = confirm.length > 0 && password !== confirm;

  if (state.message) {
    return (
      <div className="flex flex-col gap-4">
        <TrackEvent event="sign_up" params={{ method: 'email' }} />
        <p className="text-sm text-ink-soft">{state.message}</p>
        {state.email ? (
          <p className="text-sm text-ink-muted">
            We sent a link to <span className="text-ink">{state.email}</span>.
            Check spam if it is not in your inbox in a minute.
          </p>
        ) : null}
        <Link href="/login" className="text-sm text-accent-ink underline">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <TextField
        id="fullName"
        name="fullName"
        label="Full name"
        autoComplete="name"
        required
        minLength={2}
        error={state.fieldErrors?.fullName}
      />
      <TextField
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        defaultValue={defaultEmail}
        error={state.fieldErrors?.email}
      />
      <TextField
        id="phone"
        name="phone"
        type="tel"
        label="Phone"
        autoComplete="tel"
        error={state.fieldErrors?.phone}
      />
      <PasswordField
        id="password"
        name="password"
        label="Password"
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
      <Turnstile resetKey={state} />
      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="h-12 bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
      >
        {pending ? 'Creating…' : 'Create account'}
      </button>
      <p className="text-sm text-ink-muted">
        Already have an account?{' '}
        <Link href="/login" className="text-accent-ink underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

function TextField({
  id,
  name,
  label,
  type = 'text',
  autoComplete,
  required,
  minLength,
  defaultValue,
  error,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  defaultValue?: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-xs font-semibold tracking-wide uppercase"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        aria-invalid={error ? true : undefined}
        className={`h-11 border bg-white px-3 text-sm font-normal outline-none ${
          error ? 'border-red-600' : 'border-border-subtle'
        }`}
      />
      {error ? (
        <p className="text-xs font-normal normal-case text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
