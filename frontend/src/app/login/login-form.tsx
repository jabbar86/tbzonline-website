'use client';

import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { login, resendVerification, type AuthState } from '@/app/actions/auth';
import { PasswordField } from '@/components/password-field';
import { Turnstile } from '@/components/turnstile';

const initial: AuthState = {};

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, initial);
  const [hideResend, setHideResend] = useState(false);

  useEffect(() => {
    setHideResend(false);
  }, [state]);

  const showResend =
    !hideResend &&
    Boolean(state.error?.toLowerCase().includes('confirm your email'));

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-4">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <Field id="email" name="email" type="email" label="Email" required />
        <PasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
        />
        <Turnstile resetKey={state} />
        {state.error && !hideResend ? (
          <p className="text-sm text-red-700" role="alert">
            {state.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="h-12 bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
        >
          {pending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      {showResend ? (
        <ResendFromLogin onSent={() => setHideResend(true)} />
      ) : null}
      <p className="text-sm text-ink-muted">
        <Link href="/login/forgot" className="text-accent-ink underline">
          Forgot password?
        </Link>
      </p>
      <p className="text-sm text-ink-muted">
        New here?{' '}
        <Link href="/register" className="text-accent-ink underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

function ResendFromLogin({ onSent }: { onSent: () => void }) {
  const [state, action, pending] = useActionState(resendVerification, initial);

  useEffect(() => {
    if (state.message) onSent();
  }, [state.message, onSent]);

  return (
    <form action={action} className="flex flex-col gap-3 rounded-md border border-border-subtle p-3">
      <p className="text-xs font-semibold tracking-wide uppercase">
        Resend verification email
      </p>
      <input
        name="email"
        type="email"
        required
        placeholder="Email"
        className="h-11 border border-border-subtle bg-white px-3 text-sm font-normal"
      />
      <Turnstile resetKey={state} />
      {state.error ? (
        <p className="text-sm text-red-700">{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="h-10 text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
      >
        {pending ? 'Sending…' : 'Send again'}
      </button>
    </form>
  );
}

function Field({
  id,
  name,
  type,
  label,
  required,
}: {
  id: string;
  name: string;
  type: string;
  label: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-semibold tracking-wide uppercase">
      {label}
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        className="h-11 border border-border-subtle bg-white px-3 text-sm font-normal normal-case"
      />
    </label>
  );
}
