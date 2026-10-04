'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useActionState, useEffect, useRef } from 'react';
import { resendVerification, verifyEmail, type AuthState } from '@/app/actions/auth';
import { Turnstile } from '@/components/turnstile';

const initial: AuthState = {};

export function VerifyEmailForm() {
  const params = useSearchParams();
  const [state, action] = useActionState(verifyEmail, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const started = useRef(false);

  const tokenHash =
    params.get('token_hash') ??
    params.get('tokenHash') ??
    params.get('token') ??
    '';
  const type = params.get('type') ?? 'signup';
  const token = '';
  const email = params.get('email') ?? '';

  useEffect(() => {
    if (started.current) return;

    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hash.get('access_token') ?? '';
    const accessInput = formRef.current?.elements.namedItem(
      'accessToken',
    ) as HTMLInputElement | null;

    if (accessInput && accessToken) {
      accessInput.value = accessToken;
    }

    if (!tokenHash && !token && !accessToken) return;

    started.current = true;
    formRef.current?.requestSubmit();
  }, [token, tokenHash]);

  if (state.message) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-ink-soft">{state.message}</p>
        <Link href="/login" className="text-sm text-accent-ink underline">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <form ref={formRef} action={action} className="hidden">
        <input type="hidden" name="tokenHash" value={tokenHash} />
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="accessToken" defaultValue="" />
      </form>

      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : (
        <p className="text-sm text-ink-muted">
          {tokenHash || token
            ? 'Confirming your email…'
            : 'Open the link from your email, or ask for a new one below.'}
        </p>
      )}

      <ResendForm />
    </div>
  );
}

function ResendForm() {
  const [state, action, pending] = useActionState(resendVerification, initial);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2 text-xs font-semibold tracking-wide uppercase">
        Email
        <input
          name="email"
          type="email"
          required
          className="h-11 border border-border-subtle bg-white px-3 text-sm font-normal normal-case"
        />
      </label>
      <Turnstile resetKey={state} />
      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p className="text-sm text-ink-soft">{state.message}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="h-12 bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
      >
        {pending ? 'Sending…' : 'Resend verification email'}
      </button>
    </form>
  );
}
