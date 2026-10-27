'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { UnpaidNotice } from './unpaid-notice';
import { formatCurrency } from '@/lib/format';
import { readCart, useCart, useCartSync, writeCart } from '@/lib/cart';
import { useTrackBag } from '@/components/track-event';
import { Photo } from '@/components/photo';
import { NoPhoto } from '@/components/no-photo';

export default function CartPage() {
  const { items, subtotal } = useCart();
  useCartSync();
  useTrackBag('view_cart', items);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-12">
      <h1 className="font-display text-3xl sm:text-4xl">Shopping cart</h1>
      <Suspense fallback={null}>
        <UnpaidNotice />
      </Suspense>
      {items.length === 0 ? (
        <p className="mt-8 text-sm text-ink-muted">
          Your bag is empty.{' '}
          <Link href="/shop" className="text-accent-ink underline">
            Continue shopping
          </Link>
        </p>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variantId ?? 'base'}`}
              className="flex gap-4 border-b border-border-subtle pb-6"
            >
              <div className="relative size-24 shrink-0 overflow-hidden bg-surface-warm">
                {item.image ? (
                  <Photo
                    src={item.image}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <NoPhoto compact />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link href={`/product/${item.slug}`} className="font-display text-lg">
                  {item.name}
                </Link>
                {item.size || item.color ? (
                  <p className="text-xs text-ink-muted">
                    {[item.color, item.size ? `Size ${item.size}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                ) : null}
                <p className="text-sm">{formatCurrency(item.price)}</p>
                <label className="mt-2 text-xs uppercase">
                  Qty
                  <input
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(event) => {
                      const next = readCart().map((row) =>
                        row.productId === item.productId &&
                        row.variantId === item.variantId
                          ? { ...row, qty: Number(event.target.value) || 1 }
                          : row,
                      );
                      writeCart(next);
                    }}
                    className="ml-2 h-8 w-16 border border-border-subtle px-2"
                  />
                </label>
              </div>
              <button
                type="button"
                className="shrink-0 self-start text-xs text-ink-muted underline"
                onClick={() =>
                  writeCart(
                    readCart().filter(
                      (row) =>
                        !(
                          row.productId === item.productId &&
                          row.variantId === item.variantId
                        ),
                    ),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lg">
              Subtotal {formatCurrency(subtotal)}
            </p>
            <Link
              href="/checkout"
              className="flex h-12 w-full items-center justify-center bg-ink px-8 text-xs font-semibold tracking-[0.16em] text-white uppercase sm:w-auto"
            >
              Checkout
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
