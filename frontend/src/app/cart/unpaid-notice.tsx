'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { restorePendingCart } from '@/lib/cart';

/**
 * Shown when a shopper is sent back from a payment that did not go through
 * (/cart?unpaid=<order number>): the order was not placed, and their bag is
 * still here to order again.
 */
export function UnpaidNotice() {
  const order = useSearchParams().get('unpaid');

  // The bag was emptied when they went to pay; give it back.
  useEffect(() => {
    if (order) restorePendingCart(order);
  }, [order]);

  if (!order) return null;

  return (
    <p
      role="status"
      className="mt-6 border border-accent-ink/30 bg-canvas px-4 py-3 text-sm text-ink-soft"
    >
      <strong className="text-ink">Payment did not go through</strong>, so order{' '}
      {order} was not placed and nothing was charged. Your items are still in
      your bag: check out again when you are ready.
    </p>
  );
}
