'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

/**
 * Re-asks Cashfree about the payment. A link to the page itself did nothing:
 * navigating to the URL you are already on is a no-op in the app router, so
 * the server never checked again. Refreshing re-runs the page on the server.
 */
export function CheckAgain() {
  const router = useRouter();
  const [checking, startChecking] = useTransition();

  return (
    <button
      type="button"
      disabled={checking}
      onClick={() => startChecking(() => router.refresh())}
      className="inline-flex h-11 items-center border border-border-subtle px-5 text-xs tracking-widest uppercase disabled:opacity-60"
    >
      {checking ? 'Checking…' : 'Check again'}
    </button>
  );
}
