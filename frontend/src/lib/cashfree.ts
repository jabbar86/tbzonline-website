'use client';

/** Cashfree's v3 JS SDK, which opens hosted checkout from a payment session. */
const SDK_URL = 'https://sdk.cashfree.com/js/v3/cashfree.js';

interface CashfreeInstance {
  checkout(options: {
    paymentSessionId: string;
    redirectTarget?: '_self' | '_blank' | '_top';
  }): Promise<{ error?: { message?: string } } | undefined>;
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

/**
 * Sends the customer to Cashfree's payment page in this tab. On success the
 * browser leaves the site, so this only resolves with an error message when
 * checkout could not be opened.
 */
export async function openCashfreeCheckout(
  paymentSessionId: string,
  mode: 'sandbox' | 'production',
): Promise<string | null> {
  try {
    await loadSdk();
    const cashfree = window.Cashfree?.({ mode });
    if (!cashfree) return 'Could not load the payment page. Please try again.';

    const result = await cashfree.checkout({
      paymentSessionId,
      redirectTarget: '_self',
    });
    return result?.error?.message ?? null;
  } catch (error) {
    return error instanceof Error
      ? error.message
      : 'Could not open the payment page. Please try again.';
  }
}
