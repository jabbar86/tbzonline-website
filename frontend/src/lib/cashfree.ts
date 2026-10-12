'use client';

/** Cashfree's v3 JS SDK, which opens hosted checkout from a payment session. */
const SDK_URL = 'https://sdk.cashfree.com/js/v3/cashfree.js';

interface CheckoutResult {
  /** Set when the customer closed the pop-up, or it failed. */
  error?: { message?: string } | true;
  /** In an in-app browser: Cashfree redirects to the return URL itself. */
  redirect?: boolean;
  /** A payment was attempted (successful or not); confirm on the server. */
  paymentDetails?: { paymentMessage?: string };
}

interface CashfreeInstance {
  checkout(options: {
    paymentSessionId: string;
    redirectTarget?: '_self' | '_blank' | '_top' | '_modal';
  }): Promise<CheckoutResult | undefined>;
}

declare global {
  interface Window {
    Cashfree?: (options: { mode: 'sandbox' | 'production' }) => CashfreeInstance;
  }
}

let loading: Promise<void> | null = null;

function loadSdk(): Promise<void> {
  if (window.Cashfree) return Promise.resolve();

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

export type PopupOutcome =
  /** Paid, failed or closed: ask the server what happened. */
  | { kind: 'done' }
  /** Cashfree is redirecting the page itself (in-app browsers). */
  | { kind: 'redirecting' }
  /** The pop-up could not be opened at all. */
  | { kind: 'error'; message: string };

/**
 * Opens Cashfree's payment pop-up over the current page, so the shop can
 * keep showing the order's countdown. Resolves once the customer pays, fails
 * or closes it; the order's real state is then read from the server.
 */
export async function openCashfreePopup(
  paymentSessionId: string,
  mode: 'sandbox' | 'production',
): Promise<PopupOutcome> {
  try {
    await loadSdk();
    const cashfree = window.Cashfree?.({ mode });
    if (!cashfree) {
      return { kind: 'error', message: 'Could not load the payment window. Please try again.' };
    }

    const result = await cashfree.checkout({
      paymentSessionId,
      redirectTarget: '_modal',
    });
    if (result?.redirect) return { kind: 'redirecting' };
    // Closing the pop-up also reports an error; either way the server
    // decides whether anything was paid.
    return { kind: 'done' };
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
