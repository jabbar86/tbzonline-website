'use client';

import type { PopupOutcome } from './cashfree';

/** Razorpay Standard Checkout, opened over the page like Cashfree's pop-up. */
const SDK_URL = 'https://checkout.razorpay.com/v1/checkout.js';

/** What the API returns to open Razorpay checkout with. */
export interface RazorpayCheckout {
  keyId: string;
  orderId: string;
  /** In paise. */
  amount: number;
  currency: string;
  description: string;
  prefill: { name?: string; contact?: string; email?: string };
}

interface RazorpayInstance {
  open(): void;
  on(event: string, handler: (response: unknown) => void): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let loading: Promise<void> | null = null;

function loadSdk(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();

  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      reject(new Error('Could not load the payment page. Please try again.'));
    };
    document.head.appendChild(script);
  });

  return loading;
}

/**
 * Opens Razorpay's checkout. Resolves once the customer pays or closes it;
 * a failed attempt keeps the window open so they can try another method. The
 * order's real state is then read from the server, never from this result.
 * The window closes itself when the order's payment window runs out.
 */
export async function openRazorpayPopup(
  checkout: RazorpayCheckout,
  expiresAt: number,
): Promise<PopupOutcome> {
  try {
    await loadSdk();
    const Razorpay = window.Razorpay;
    if (!Razorpay) {
      return {
        kind: 'error',
        message: 'Could not load the payment window. Please try again.',
      };
    }

    const seconds = Math.max(60, Math.floor((expiresAt - Date.now()) / 1000));

    return await new Promise<PopupOutcome>((resolve) => {
      const instance = new Razorpay({
        key: checkout.keyId,
        order_id: checkout.orderId,
        amount: checkout.amount,
        currency: checkout.currency,
        name: 'TBZ Online',
        description: checkout.description,
        prefill: checkout.prefill,
        theme: { color: '#1a1a1a' },
        timeout: seconds,
        handler: () => resolve({ kind: 'done' }),
        modal: {
          ondismiss: () => resolve({ kind: 'done' }),
          confirm_close: true,
        },
      });
      instance.open();
    });
  } catch (error) {
    return {
      kind: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Could not open the payment window. Please try again.',
    };
  }
}
