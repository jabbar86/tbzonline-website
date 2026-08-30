'use server';

import { ApiError, apiFetch } from '@/lib/api';
import type { CartItem } from '@/lib/types';

export interface CheckoutState {
  error?: string;
  orderId?: string;
  orderNumber?: string;
}

export async function placeOrder(
  items: CartItem[],
  formData: FormData,
): Promise<CheckoutState> {
  if (items.length === 0) {
    return { error: 'Your bag is empty.' };
  }

  try {
    const order = await apiFetch<{ id: string; orderNumber: string }>(
      '/store/checkout',
      {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            qty: item.qty,
          })),
          shippingAddress: {
            fullName: String(formData.get('fullName') ?? '').trim(),
            phone: String(formData.get('phone') ?? '').trim(),
            line1: String(formData.get('line1') ?? '').trim(),
            line2: String(formData.get('line2') ?? '').trim(),
            city: String(formData.get('city') ?? '').trim(),
            state: String(formData.get('state') ?? '').trim(),
            pincode: String(formData.get('pincode') ?? '').trim(),
            country: 'India',
          },
          saveAddress: formData.get('saveAddress') === 'on',
        }),
      },
    );

    return { orderId: order.id, orderNumber: order.orderNumber };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Checkout failed.',
    };
  }
}
