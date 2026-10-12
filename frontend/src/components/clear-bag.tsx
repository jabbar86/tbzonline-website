'use client';

import { useEffect } from 'react';
import { dropPendingCart, writeCart } from '@/lib/cart';

/**
 * The bag survives the trip to Cashfree so a failed payment leaves the
 * customer their items. It is emptied here, once the server has confirmed the
 * order is paid and redirected to it.
 */
export function ClearBagOnPaid() {
  useEffect(() => {
    writeCart([]);
    dropPendingCart();
  }, []);

  return null;
}
