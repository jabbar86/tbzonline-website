'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch, publicFetch } from '@/lib/api';

/**
 * Cancels an order before it ships: a signed-in customer's by id, a guest's
 * by order number and the secret key from their order link.
 */
export async function cancelOrder(target: {
  orderId: string;
  orderNumber: string;
  guestKey?: string;
}): Promise<{ error?: string }> {
  try {
    if (target.guestKey) {
      await publicFetch(
        `/store/guest/orders/${encodeURIComponent(target.orderNumber)}/cancel?key=${encodeURIComponent(target.guestKey)}`,
        { method: 'POST' },
      );
      revalidatePath(`/orders/${target.orderNumber}`);
    } else {
      await apiFetch(
        `/store/orders/${encodeURIComponent(target.orderId)}/cancel`,
        { method: 'POST' },
        { authRedirect: false },
      );
      revalidatePath(`/account/orders/${target.orderId}`);
      revalidatePath('/account/orders');
    }
    return {};
  } catch (error) {
    return {
      error:
        error instanceof ApiError
          ? error.message
          : 'Could not cancel the order. Please try again.',
    };
  }
}
