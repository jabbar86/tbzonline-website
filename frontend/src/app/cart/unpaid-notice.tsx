'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { restorePendingCart } from '@/lib/cart';
import { OrderFailed } from '@/components/order-failed';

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
    <OrderFailed orderNumber={order}>
      The order was not placed and nothing was charged. Your items are still
      in your bag: check out again when you are ready.
    </OrderFailed>
  );
}
