'use client';

import { useEffect } from 'react';
import { writeCart } from '@/lib/cart';

/**
 * The bag survives the trip to Cashfree on purpose, so an abandoned or failed
 * payment leaves the customer their items to retry with. It is only emptied
 * once the server has confirmed the order is paid.
 */
export function ClearBagOnPaid() {
  useEffect(() => {
    writeCart([]);
  }, []);

  return null;
}
