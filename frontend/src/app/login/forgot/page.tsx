'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { forgotPassword, type AuthState } from '@/app/actions/auth';
import { Turnstile } from '@/components/turnstile';

const initial: AuthState = {};

export default function ForgotPage() {
  const [state, action, pending] = useActionState(forgotPassword, initial);

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-5 sm:py-16">
      <Link
        href="/"
        className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
      >
        ← Back to homepage
      </Link>
      <h1 className="mt-6 font-display text-3xl sm:text-4xl">Forgot password</h1>
      <form action={action} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-xs font-semibold uppercase">
          Email
          <input
            name="email"
            type="email"
            required
            className="h-11 border border-border-subtle px-3 text-sm font-normal normal-case"
          />
        </label>
        <Turnstile resetKey={state} />
        {state.error ? <p className="text-sm text-red-700">{state.error}</p> : null}
        {state.message ? (
          <p className="text-sm text-ink-soft">{state.message}</p>
        ) : null}
        {state.resetUrl ? (
          <a href={state.resetUrl} className="text-sm text-accent-ink underline">
            Open reset link
          </a>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="h-12 bg-ink text-xs tracking-widest text-white uppercase"
        >
          {pending ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
    </main>
  );
}
