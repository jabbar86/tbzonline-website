'use server';

import { cookies } from 'next/headers';
import { ApiError, apiFetch, publicFetch } from '@/lib/api';
import { clientIpHeaders, turnstileHeaders } from '@/lib/request-headers';
import { SESSION_COOKIE } from '@/lib/session';
import type { RazorpayCheckout } from '@/lib/razorpay';
import type { CartItem } from '@/lib/types';

export type PaymentMethod = 'cod' | 'online';

export interface CheckoutState {
  error?: string;
  orderId?: string;
  orderNumber?: string;
  /** Cashfree payment session to open checkout with, and the SDK mode. */
  paymentSessionId?: string;
  paymentMode?: 'sandbox' | 'production';
  /** Set instead when the store takes payment through Razorpay. */
  razorpay?: RazorpayCheckout;
  /** ISO timestamp the link stops being payable. */
  expiresAt?: string;
  /** A guest's order secret, for the order link (/orders/<n>?key=...). */
  accessKey?: string;
}

interface CheckoutResponse {
  id: string;
  orderNumber: string;
  accessKey?: string;
  payment?: {
    gateway?: 'cashfree' | 'razorpay';
    method: string;
    paymentSessionId?: string;
    mode?: 'sandbox' | 'production';
    razorpay?: RazorpayCheckout;
    expiresAt: string;
  };
}

export async function placeOrder(
  items: CartItem[],
  formData: FormData,
): Promise<CheckoutState> {
  if (items.length === 0) {
    return { error: 'Your bag is empty.' };
  }

  const paymentMethod: PaymentMethod =
    formData.get('paymentMethod') === 'cod' ? 'cod' : 'online';

  // Without a session this is a guest checkout: the order goes to the email
  // given, behind the captcha.
  const signedIn = Boolean((await cookies()).get(SESSION_COOKIE)?.value);
  const email = String(formData.get('email') ?? '').trim();
  if (!signedIn && !email) {
    return { error: 'Enter your email so we can send your order confirmation.' };
  }

  try {
    const order = await apiFetch<CheckoutResponse>(
      signedIn ? '/store/checkout' : '/store/checkout/guest',
      {
      method: 'POST',
      headers: signedIn
        ? undefined
        : { ...turnstileHeaders(formData), ...(await clientIpHeaders()) },
      body: JSON.stringify({
        ...(signedIn ? {} : { email }),
        paymentMethod,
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
        saveAddress: signedIn && formData.get('saveAddress') === 'on',
        couponCode: String(formData.get('couponCode') ?? '').trim() || undefined,
        whatsappOptIn: formData.get('whatsappOptIn') === 'on',
      }),
      },
      { authRedirect: signedIn },
    );

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentSessionId: order.payment?.paymentSessionId,
      paymentMode: order.payment?.mode,
      razorpay: order.payment?.razorpay,
      expiresAt: order.payment?.expiresAt,
      accessKey: order.accessKey,
    };
  } catch (error) {
    return {
      error: error instanceof ApiError ? error.message : 'Checkout failed.',
    };
  }
}

export interface PaymentCheckError {
  error: string;
  /** True when retrying is likely to help, i.e. the API was unreachable. */
  retryable?: boolean;
}

export interface OrderPaymentState {
  id: string;
  orderNumber: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  status: string;
  total: string;
  /** Set once a COD order's advance is paid; the balance stays cash. */
  advancePaidAt?: string | null;
  /** 'failed' when still unpaid and the last try failed or was abandoned. */
  lastAttempt?: 'failed' | null;
}

/**
 * Settles an order against Cashfree on demand. Called when the customer
 * returns from the payment page, so the result does not wait on the webhook —
 * which may not have arrived yet, or at all if they simply came back.
 */
export async function refreshOrderPayment(
  orderNumber: string,
  key?: string,
): Promise<OrderPaymentState | PaymentCheckError> {
  try {
    // A guest has no session; their link carries the order's secret instead.
    return key
      ? await publicFetch<OrderPaymentState>(
          `/store/guest/orders/${encodeURIComponent(orderNumber)}/reconcile?key=${encodeURIComponent(key)}`,
          { method: 'POST' },
        )
      : await apiFetch<OrderPaymentState>(
          `/store/orders/${encodeURIComponent(orderNumber)}/reconcile`,
          { method: 'POST' },
        );
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message };
    }

    // A non-ApiError here is the fetch itself failing — the API is
    // unreachable. Say so, because "could not check" reads like the payment
    // is in doubt when actually nothing about it has been read yet.
    return {
      error: 'We could not reach the store to confirm this payment.',
      retryable: true,
    };
  }
}

export interface CouponResult {
  valid: boolean;
  discount: number;
  code: string | null;
  reason: string | null;
}

/**
 * Previews a code against the cart. Checkout re-checks it server side against
 * its own subtotal, so this is a courtesy rather than the decision.
 */
export async function applyCoupon(
  code: string,
  subtotal: number,
): Promise<CouponResult> {
  try {
    return await apiFetch<CouponResult>(
      '/store/coupons/apply',
      { method: 'POST', body: JSON.stringify({ code, subtotal }) },
      { authRedirect: false },
    );
  } catch (error) {
    return {
      valid: false,
      discount: 0,
      code: null,
      reason:
        error instanceof ApiError
          ? error.message
          : 'Could not check that code.',
    };
  }
}

/**
 * The payment state of an order whose bag was set aside, checked quietly in
 * the background: never redirects to sign-in, and gives null when the
 * answer is unknown (signed out, unreachable) so the bag is left as it is.
 */
export async function peekOrderPayment(
  orderNumber: string,
  key?: string,
): Promise<OrderPaymentState | null> {
  try {
    return key
      ? await publicFetch<OrderPaymentState>(
          `/store/guest/orders/${encodeURIComponent(orderNumber)}/reconcile?key=${encodeURIComponent(key)}`,
          { method: 'POST' },
        )
      : await apiFetch<OrderPaymentState>(
          `/store/orders/${encodeURIComponent(orderNumber)}/reconcile`,
          { method: 'POST' },
          { authRedirect: false },
        );
  } catch {
    return null;
  }
}
