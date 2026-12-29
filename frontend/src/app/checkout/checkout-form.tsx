'use client';

import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { applyCoupon, placeOrder } from '@/app/actions/checkout';
import type { PaymentMethod } from '@/app/actions/checkout';
import { formatCurrency } from '@/lib/format';
import {
  restorePendingCart,
  stashCartForPayment,
  useCart,
  useCartSync,
  writeCart,
} from '@/lib/cart';
import type { Address } from '@/lib/types';
import { openCashfreePopup } from '@/lib/cashfree';
import { openRazorpayPopup } from '@/lib/razorpay';
import { PaymentCountdown } from './payment-countdown';
import { useTrackBag } from '@/components/track-event';
import { cartParams, track, trackOnce } from '@/lib/analytics';
import { Turnstile } from '@/components/turnstile';
import {
  AddressFields,
  EMPTY_ADDRESS,
  type AddressDraft,
} from '@/components/address-fields';

const NEW_ADDRESS = 'new';

function toDraft(address: Address): AddressDraft {
  return {
    fullName: address.fullName ?? '',
    phone: address.phone ?? '',
    line1: address.line1,
    line2: address.line2 ?? '',
    city: address.city,
    state: address.state,
    pincode: address.pincode,
  };
}

export function CheckoutForm({
  addresses = [],
  shippingFee,
  freeShippingAbove,
  codAdvance,
  codEnabled = false,
  guest = false,
}: {
  addresses?: Address[];
  shippingFee: number;
  freeShippingAbove: number;
  codAdvance: number;
  /** Whether the store offers cash on delivery (off: online only). */
  codEnabled?: boolean;
  /** Signed out: ask for an email, and no address book. */
  guest?: boolean;
}) {
  const { items, subtotal } = useCart();
  useCartSync();
  useTrackBag('begin_checkout', items);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<{ orderNumber: string; link: string }>();
  const [pending, setPending] = useState(false);
  // The order being paid in the gateway's pop-up, for the countdown above it.
  const [paying, setPaying] = useState<{
    orderNumber: string;
    returnUrl: string;
    expiresAt: number;
    totalMs: number;
  } | null>(null);
  const leaving = useRef(false);
  // Pop-up closed or time up: the return page asks the server what happened
  // and sends them to their order, back to their bag, or to wait.
  const settle = useCallback((returnUrl: string) => {
    if (leaving.current) return;
    leaving.current = true;
    window.location.assign(returnUrl);
  }, []);
  const [method, setMethod] = useState<PaymentMethod>('online');

  // Default to the saved address the customer marked default, else the first
  // one. Someone who has ordered before should not retype anything.
  const preferred =
    addresses.find((address) => address.isDefault) ?? addresses[0];
  const [selectedId, setSelectedId] = useState<string>(
    preferred?.id ?? NEW_ADDRESS,
  );
  const [draft, setDraft] = useState<AddressDraft>(
    preferred ? toDraft(preferred) : EMPTY_ADDRESS,
  );

  const usingNew = selectedId === NEW_ADDRESS;

  // Mirrors the server's rule exactly. The button used to promise the
  // subtotal while the order was charged subtotal + shipping.
  const [coupon, setCoupon] = useState<{ code: string; discount: number }>();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string>();
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // Free shipping is judged on the subtotal before any discount, so a code
  // cannot quietly push an order under the threshold and add a fee.
  const shipping = subtotal >= freeShippingAbove ? 0 : shippingFee;
  const discount = Math.min(coupon?.discount ?? 0, subtotal);
  const cod = method === 'cod';
  // Cash on delivery costs extra (same rule as the API): ₹150 per piece,
  // added on top and paid online to confirm the order; the items are paid
  // in full in cash when they arrive (two ₹1,650 dresses: ₹300 now, ₹3,300
  // cash, ₹3,600 in all).
  const pieces = items.reduce((sum, item) => sum + item.qty, 0);
  const codFee = cod ? codAdvance * pieces : 0;
  const itemsTotal = Math.max(0, subtotal - discount) + shipping;
  const total = itemsTotal + codFee;
  const awayFromFree = freeShippingAbove - subtotal;

  // While Cashfree's pop-up is open the bag is already set aside, so this
  // view (not the empty-bag message) sits behind it, with the countdown.
  if (paying) {
    return (
      <>
        <PaymentCountdown
          expiresAt={paying.expiresAt}
          totalMs={paying.totalMs}
          orderNumber={paying.orderNumber}
          onExpire={() => settle(paying.returnUrl)}
        />
        <div className="py-8">
          <h2 className="font-display text-3xl">Complete your payment</h2>
          <p className="mt-3 text-sm text-ink-muted">
            Order {paying.orderNumber} is waiting for payment in the secure
            payment window. If you close it without paying, your items go back to your
            bag.
          </p>
          <button
            type="button"
            onClick={() => settle(paying.returnUrl)}
            className="mt-6 inline-flex h-11 items-center border border-border-subtle px-5 text-xs tracking-widest uppercase"
          >
            I have paid / check status
          </button>
        </div>
      </>
    );
  }

  if (done) {
    return (
      <div className="py-8">
        <h2 className="font-display text-3xl">Order placed</h2>
        <p className="mt-3 text-sm text-ink-muted">
          {done.orderNumber} will be collected as cash on delivery.{' '}
          {guest
            ? 'We have emailed you a confirmation with a link to follow your order.'
            : 'You can track it from your account.'}
        </p>
        <Link
          href={done.link}
          className="mt-6 inline-flex h-11 items-center bg-ink px-5 text-xs tracking-widest text-white uppercase"
        >
          View order
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-ink-muted">
        Nothing to checkout.{' '}
        <Link href="/shop" className="text-accent-ink underline">
          Shop now
        </Link>
      </p>
    );
  }

  return (
    <form
      className="grid gap-10 lg:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError(undefined);
        const result = await placeOrder(items, new FormData(event.currentTarget));
        if (result.error) {
          setPending(false);
          setError(result.error);
          return;
        }

        // The order exists now: address and payment choice are settled.
        const funnel = {
          ...cartParams(items),
          ...(coupon ? { coupon: coupon.code } : {}),
        };
        track('add_shipping_info', { ...funnel, shipping_tier: 'Standard' });
        track('add_payment_info', {
          ...funnel,
          payment_type: cod ? 'Cash on delivery' : 'Online',
        });

        if (result.paymentSessionId || result.razorpay) {
          // The bag empties as they go to pay, but a copy is kept against
          // the order: if the payment does not go through, the return page
          // sends them back to /cart, which puts the items back.
          const orderNumber = result.orderNumber ?? '';
          if (orderNumber) stashCartForPayment(orderNumber, result.accessKey);
          const returnUrl = `/checkout/return?order=${encodeURIComponent(orderNumber)}${
            result.accessKey ? `&key=${encodeURIComponent(result.accessKey)}` : ''
          }`;
          const expiresAt = result.expiresAt
            ? Date.parse(result.expiresAt)
            : Date.now() + 15 * 60_000;
          setPaying({
            orderNumber,
            returnUrl,
            expiresAt,
            totalMs: expiresAt - Date.now(),
          });

          const outcome = result.razorpay
            ? await openRazorpayPopup(result.razorpay, expiresAt)
            : await openCashfreePopup(
                result.paymentSessionId ?? '',
                result.paymentMode ?? 'production',
              );
          if (outcome.kind === 'error') {
            restorePendingCart(orderNumber);
            setPaying(null);
            setPending(false);
            setError(outcome.message);
            return;
          }
          // In an in-app browser Cashfree redirects to the return page itself.
          if (outcome.kind === 'done') settle(returnUrl);
          return;
        }

        setPending(false);
        // No online step: the order is placed now, so it counts as a sale.
        if (result.orderNumber) {
          trackOnce(`purchase_${result.orderNumber}`, 'purchase', {
            ...cartParams(items),
            transaction_id: result.orderNumber,
            value: total,
            shipping,
            ...(coupon ? { coupon: coupon.code } : {}),
            payment_type: cod ? 'Cash on delivery' : 'Online',
          });
        }
        writeCart([]);
        setDone({
          orderNumber: result.orderNumber ?? 'Your order',
          link:
            guest && result.accessKey && result.orderNumber
              ? `/orders/${encodeURIComponent(result.orderNumber)}?key=${encodeURIComponent(result.accessKey)}`
              : '/account/orders',
        });
      }}
    >
      <div className="flex flex-col gap-4">
        {guest ? (
          <section className="flex flex-col gap-3 border-b border-border-subtle pb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl">Contact</h2>
              <p className="text-sm text-ink-muted">
                Have an account?{' '}
                <Link rel="nofollow"
                  href="/login?next=/checkout"
                  className="text-accent-ink underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="checkout-email" className="text-sm text-ink">
                Email <span className="text-red-600">*</span>
              </label>
              <input
                id="checkout-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                className="h-11 w-full border border-border-subtle bg-white px-3 text-sm text-ink outline-none placeholder:text-ink-muted/60 focus:border-ink"
              />
              <p className="text-xs text-ink-muted">
                We send your order confirmation and delivery updates here. No
                account needed.
              </p>
            </div>
            <h2 className="mt-4 font-display text-2xl">Delivery</h2>
          </section>
        ) : null}
        {addresses.length > 0 ? (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-xs font-semibold tracking-wide uppercase">
              Deliver to
            </legend>
            {addresses.map((address) => (
              <SavedAddress
                key={address.id}
                address={address}
                checked={selectedId === address.id}
                onSelect={() => {
                  setSelectedId(address.id);
                  setDraft(toDraft(address));
                }}
              />
            ))}
            <label
              className={`flex cursor-pointer items-center gap-3 border p-3 text-sm ${
                usingNew ? 'border-ink bg-ink/[0.03]' : 'border-border-subtle'
              }`}
            >
              <input
                type="radio"
                name="addressChoice"
                checked={usingNew}
                onChange={() => {
                  setSelectedId(NEW_ADDRESS);
                  setDraft(EMPTY_ADDRESS);
                }}
              />
              Use a new address
            </label>
          </fieldset>
        ) : null}

        {usingNew || addresses.length === 0 ? (
          <>
            <AddressFields value={draft} onChange={setDraft} />
            {guest ? null : (
              <label className="flex items-center gap-2 text-sm text-ink-soft">
                <input type="checkbox" name="saveAddress" defaultChecked />
                Save this address
              </label>
            )}
          </>
        ) : (
          // A saved address still has to reach the server, and the checkout
          // API takes the address itself rather than an id.
          Object.entries(draft).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))
        )}

        {/* Ticked by default; the API sends updates only to an Indian mobile. */}
        <label className="flex items-start gap-2 text-sm text-ink-soft">
          <input
            type="checkbox"
            name="whatsappOptIn"
            defaultChecked
            className="mt-0.5"
          />
          <span className="flex items-center gap-1.5">
            <WhatsAppIcon className="size-4 shrink-0 text-[#25D366]" />
            Send order updates on WhatsApp to this number
          </span>
        </label>
      </div>

      <aside className="h-fit border border-border-subtle bg-white p-6">
        <h2 className="font-display text-2xl">Payment</h2>
        <div className="mt-4 flex flex-col gap-2">
          <PaymentChoice
            value="online"
            checked={method === 'online'}
            onSelect={setMethod}
            title="Pay online"
            hint="UPI, cards and netbanking."
          />
          {codEnabled ? (
            <PaymentChoice
              value="cod"
              checked={method === 'cod'}
              onSelect={setMethod}
              title="Cash on delivery"
              hint={`${formatCurrency(codAdvance)} cash on delivery charge per piece${
                pieces > 1 ? ` (${formatCurrency(codAdvance * pieces)} for ${pieces} pieces)` : ''
              }, paid online now to confirm the order. Then ${formatCurrency(itemsTotal)} in cash when it arrives.`}
            />
          ) : (
            <p className="text-xs text-ink-muted">
              We accept online payment only. Cash on delivery is not available.
            </p>
          )}
        </div>
        <ul className="mt-6 flex flex-col gap-3 text-sm">
          {items.map((item) => (
            <li key={`${item.productId}-${item.variantId}`} className="flex justify-between gap-3">
              <span className="min-w-0 break-words">
                {item.qty} × {item.name}
              </span>
              <span className="shrink-0">{formatCurrency(Number(item.price) * item.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 border-t border-border-subtle pt-4">
          {coupon ? (
            <div className="flex items-center justify-between gap-3 text-sm">
              <span>
                Code <span className="font-semibold">{coupon.code}</span> applied
              </span>
              <button
                type="button"
                onClick={() => {
                  setCoupon(undefined);
                  setCouponInput('');
                }}
                className="text-xs tracking-wide text-accent-ink uppercase hover:underline"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  name="couponInput"
                  value={couponInput}
                  onChange={(event) => {
                    setCouponInput(event.target.value);
                    setCouponError(undefined);
                  }}
                  placeholder="Discount code"
                  aria-label="Discount code"
                  className="h-11 min-w-0 flex-1 border border-border-subtle bg-white px-3 text-sm uppercase"
                />
                <button
                  type="button"
                  disabled={checkingCoupon || couponInput.trim() === ''}
                  onClick={async () => {
                    setCheckingCoupon(true);
                    setCouponError(undefined);
                    const result = await applyCoupon(couponInput, subtotal);
                    setCheckingCoupon(false);

                    if (result.valid && result.code) {
                      setCoupon({ code: result.code, discount: result.discount });
                    } else {
                      setCouponError(result.reason ?? 'That code is not valid.');
                    }
                  }}
                  className="h-11 shrink-0 border border-ink px-4 text-xs font-semibold tracking-[0.14em] uppercase disabled:opacity-40"
                >
                  {checkingCoupon ? 'Checking…' : 'Apply'}
                </button>
              </div>
              {couponError ? (
                <p className="text-xs text-red-700" role="alert">
                  {couponError}
                </p>
              ) : null}
            </div>
          )}
        </div>

        {/* Carries the applied code with the order; the server re-checks it. */}
        <input type="hidden" name="couponCode" value={coupon?.code ?? ''} />

        <dl className="mt-4 flex flex-col gap-2 border-t border-border-subtle pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatCurrency(subtotal)}</dd>
          </div>
          {discount > 0 ? (
            <div className="flex justify-between text-accent-ink">
              <dt>Discount</dt>
              <dd>−{formatCurrency(discount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd>
              {shipping === 0 ? (
                <span className="text-accent-ink">Free</span>
              ) : (
                formatCurrency(shipping)
              )}
            </dd>
          </div>
          {cod ? (
            <div className="flex justify-between">
              <dt>
                Cash on delivery charge
                {pieces > 1 ? (
                  <span className="text-ink-muted">
                    {' '}
                    ({pieces} × {formatCurrency(codAdvance)})
                  </span>
                ) : null}
              </dt>
              <dd>{formatCurrency(codFee)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-border-subtle pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatCurrency(total)}</dd>
          </div>
          {cod ? (
            <>
              <div className="flex justify-between">
                <dt>Pay now online (COD charge)</dt>
                <dd>{formatCurrency(codFee)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Pay in cash on delivery</dt>
                <dd>{formatCurrency(itemsTotal)}</dd>
              </div>
            </>
          ) : null}
        </dl>
        {shipping > 0 && awayFromFree > 0 ? (
          <p className="mt-3 text-xs text-ink-muted">
            Add {formatCurrency(awayFromFree)} more for free shipping.
          </p>
        ) : null}
        {error ? (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        {guest ? (
          // Guest orders are public, so a captcha keeps bots from flooding
          // the shop with fake orders. A token works once: reset on errors.
          <div className="mt-6">
            <Turnstile resetKey={error} />
          </div>
        ) : null}
        {/* Store policy, said before they pay rather than after. */}
        <p className="mt-6 text-xs font-medium text-ink-soft">
          Orders cannot be cancelled once placed, cash on delivery included,
          and we do not offer refunds (the COD charge is non-refundable).
          Please check your size, colour and address before paying.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          A secure payment window opens right here, with a timer
          at the top. Please complete the payment within 15 minutes; after
          that the order expires and your items return to your bag.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="mt-3 h-12 w-full bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
        >
          {pending
            ? 'Taking you to payment…'
            : cod
              ? `Pay ${formatCurrency(codFee)} & place COD order`
              : `Pay ${formatCurrency(total)}`}
        </button>
      </aside>
    </form>
  );
}

function PaymentChoice({
  value,
  checked,
  onSelect,
  title,
  hint,
}: {
  value: PaymentMethod;
  checked: boolean;
  onSelect: (value: PaymentMethod) => void;
  title: string;
  hint: string;
}) {
  return (
    <label
      className={`flex cursor-pointer gap-3 border p-3 ${
        checked ? 'border-ink bg-ink/[0.03]' : 'border-border-subtle'
      }`}
    >
      <input
        type="radio"
        name="paymentMethod"
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        className="mt-1"
      />
      <span className="flex flex-col gap-1">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-ink-muted">{hint}</span>
      </span>
    </label>
  );
}

function SavedAddress({
  address,
  checked,
  onSelect,
}: {
  address: Address;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <label
      className={`flex cursor-pointer gap-3 border p-3 ${
        checked ? 'border-ink bg-ink/[0.03]' : 'border-border-subtle'
      }`}
    >
      <input
        type="radio"
        name="addressChoice"
        checked={checked}
        onChange={onSelect}
        className="mt-1"
      />
      <span className="flex min-w-0 flex-col gap-0.5 text-sm">
        <span className="font-semibold">
          {address.fullName ?? 'Saved address'}
          {address.isDefault ? (
            <span className="ml-2 text-[10px] tracking-[0.14em] text-accent-ink uppercase">
              Default
            </span>
          ) : null}
        </span>
        <span className="text-ink-muted">
          {[address.line1, address.line2, address.city, address.state, address.pincode]
            .filter(Boolean)
            .join(', ')}
        </span>
        {address.phone ? (
          <span className="text-ink-muted">{address.phone}</span>
        ) : null}
      </span>
    </label>
  );
}

