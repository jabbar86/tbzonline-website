'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { cancelOrder } from '@/app/actions/orders';
import { track } from '@/lib/analytics';

/**
 * "Cancel order" on a COD order's page, while it has not shipped. Asks once
 * more before cancelling, and says the COD charge paid online is kept
 * (non-refundable), since it cannot be undone from here.
 */
export function CancelOrder({
  orderId,
  orderNumber,
  guestKey,
  codCharge,
}: {
  orderId: string;
  orderNumber: string;
  guestKey?: string;
  codCharge: string | null;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="mt-6 text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase underline underline-offset-4 hover:text-ink"
      >
        Cancel order
      </button>
    );
  }

  return (
    <div className="mt-6 border border-border-subtle bg-canvas p-4 text-sm">
      <p className="font-medium text-ink">Cancel order {orderNumber}?</p>
      <p className="mt-1 text-ink-muted">
        This cannot be undone.
        {codCharge
          ? ` The ${codCharge} COD charge you paid online is non-refundable, and no cash will be collected.`
          : ''}
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              setError(undefined);
              const result = await cancelOrder({
                orderId,
                orderNumber,
                guestKey,
              });
              if (result.error) {
                setError(result.error);
                return;
              }
              track('cancel_order', { transaction_id: orderNumber });
              setConfirming(false);
              router.refresh();
            })
          }
          className="h-10 bg-ink px-4 text-xs font-semibold tracking-[0.14em] text-white uppercase disabled:opacity-60"
        >
          {pending ? 'Cancelling…' : 'Yes, cancel order'}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirming(false)}
          className="h-10 border border-border-subtle px-4 text-xs font-semibold tracking-[0.14em] uppercase hover:border-ink"
        >
          Keep my order
        </button>
      </div>
    </div>
  );
}
