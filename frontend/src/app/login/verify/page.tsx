import { Suspense } from 'react';
import { VerifyEmailForm } from './verify-form';

export default function VerifyEmailPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:px-5 sm:py-16">
      <h1 className="font-display text-3xl sm:text-4xl">Verify email</h1>
      <p className="mt-2 mb-8 text-sm text-ink-muted">
        Confirm your address, then sign in to continue.
      </p>
      <Suspense>
        <VerifyEmailForm />
      </Suspense>
    </main>
  );
}
