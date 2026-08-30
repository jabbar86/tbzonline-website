'use client';

import { useState } from 'react';
import Link from 'next/link';
import { placeOrder } from '@/app/actions/checkout';
import { formatCurrency } from '@/lib/format';
import { useCart, writeCart } from '@/lib/cart';

export function CheckoutForm() {
  const { items, subtotal } = useCart();
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<{ orderNumber: string }>();
  const [pending, setPending] = useState(false);

  if (done) {
    return (
      <div className="py-8">
        <h2 className="font-display text-3xl">Order placed</h2>
        <p className="mt-3 text-sm text-ink-muted">
          {done.orderNumber} will be collected as cash on delivery. You can
          track it from your account.
        </p>
        <Link
          href="/account/orders"
          className="mt-6 inline-flex h-11 items-center bg-ink px-5 text-xs tracking-widest text-white uppercase"
        >
          View orders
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
        setPending(false);
        if (result.error) {
          setError(result.error);
          return;
        }
        writeCart([]);
        setDone({ orderNumber: result.orderNumber ?? 'Your order' });
      }}
    >
      <div className="flex flex-col gap-4">
        <Field name="fullName" label="Full name" required />
        <Field name="phone" label="Phone" required />
        <Field name="line1" label="Address" required />
        <Field name="line2" label="Apartment, suite (optional)" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="city" label="City" required />
          <Field name="state" label="State" required />
        </div>
        <Field name="pincode" label="Pincode" required />
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="saveAddress" defaultChecked />
          Save this address
        </label>
      </div>

      <aside className="h-fit border border-border-subtle bg-white p-6">
        <h2 className="font-display text-2xl">Payment</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Cash on delivery. Pay when the order arrives.
        </p>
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
        <p className="mt-6 flex justify-between text-base font-semibold">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </p>
        {error ? (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="mt-6 h-12 w-full bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
        >
          {pending ? 'Placing order…' : 'Place COD order'}
        </button>
      </aside>
    </form>
  );
}

function Field({
  name,
  label,
  required,
}: {
  name: string;
  label: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-semibold tracking-wide uppercase">
      {label}
      <input
        name={name}
        required={required}
        className="h-11 border border-border-subtle bg-white px-3 text-sm font-normal normal-case"
      />
    </label>
  );
}
