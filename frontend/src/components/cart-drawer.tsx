'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getRecommendations } from '@/app/actions/recommendations';
import { onCartDrawerOpen, setCartQty, syncCart, useCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/format';
import type { CartItem, ProductCard } from '@/lib/types';
import { Photo } from '@/components/photo';
import { NoPhoto } from '@/components/no-photo';

/** The struck-through price, only when it is really above the selling one. */
function wasPrice(item: CartItem): number | null {
  const was = Number(item.compareAt);
  return Number.isFinite(was) && was > Number(item.price) ? was : null;
}

export function CartDrawer({
  shippingFee,
  freeShippingAbove,
}: {
  shippingFee: number;
  freeShippingAbove: number;
}) {
  // Remembered as the page it was opened on, so following a link inside the
  // drawer (a product, the cart, checkout) closes it without an extra effect.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const [recommended, setRecommended] = useState<ProductCard[] | null>(null);
  const { items, count, subtotal } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const open = openedOn === pathname;
  const close = () => setOpenedOn(null);

  useEffect(
    () => onCartDrawerOpen(() => setOpenedOn(window.location.pathname)),
    [],
  );

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenedOn(null);
    };
    window.addEventListener('keydown', onKey);
    void syncCart();

    if (recommended === null) {
      getRecommendations()
        .then(setRecommended)
        .catch(() => setRecommended([]));
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, recommended]);

  const mrp = items.reduce(
    (sum, item) => sum + (wasPrice(item) ?? Number(item.price)) * item.qty,
    0,
  );
  const savings = mrp - subtotal;
  // Same rule as checkout, so the two never disagree.
  const shipping = subtotal >= freeShippingAbove ? 0 : shippingFee;
  const total = subtotal + shipping;
  const awayFromFree = freeShippingAbove - subtotal;

  const inBag = new Set(items.map((item) => item.productId));
  const picks = (recommended ?? [])
    .filter((product) => !inBag.has(product.id))
    .slice(0, 8);

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      <div
        onClick={close}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-5">
          <h2 className="font-display text-2xl">Shopping cart</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
          >
            <X className="size-4" aria-hidden />
            Close
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
              <p className="text-sm text-ink-muted">Your bag is empty.</p>
              <Link
                href="/shop"
                className="inline-flex h-11 items-center bg-ink px-6 text-xs font-semibold tracking-[0.16em] text-white uppercase"
              >
                Continue shopping
              </Link>
            </div>
          ) : (
            <ul>
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId ?? 'base'}`}
                  className="flex gap-4 border-b border-border-subtle px-5 py-5"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative h-24 w-[4.5rem] shrink-0 overflow-hidden bg-surface-warm"
                  >
                    {item.image ? (
                      <Photo
                        src={item.image}
                        alt=""
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    ) : (
                      <NoPhoto compact />
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-display text-base leading-snug hover:text-accent-ink"
                    >
                      {item.name}
                      {item.size ? ` - ${item.size}` : ''}
                    </Link>
                    <p className="text-sm">
                      <span className="text-ink-muted">{item.qty} × </span>
                      <span className="font-semibold">
                        {formatCurrency(item.price)}
                      </span>
                      {wasPrice(item) ? (
                        <span className="ml-1.5 text-xs text-ink-muted line-through">
                          {formatCurrency(wasPrice(item)!)}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCartQty(item.productId, item.variantId, 0)}
                    aria-label={`Remove ${item.name}`}
                    className="self-start text-ink-muted hover:text-ink"
                  >
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {picks.length > 0 ? (
            <section className="px-5 pt-6">
              <h3 className="font-display text-lg">Recommended for you</h3>
              <ul className="-mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
                {picks.map((product) => {
                  const now = Number(product.sellingPrice);
                  const was = Number(product.compareAtPrice);
                  const onSale = Number.isFinite(was) && was > now;

                  return (
                    <li key={product.id} className="w-36 shrink-0 snap-start">
                      <Link
                        href={`/product/${product.slug}`}
                        className="block border border-border-subtle bg-white"
                      >
                        <div className="relative aspect-[3/4] overflow-hidden bg-surface-warm">
                          {product.thumbnail ? (
                            <Photo
                              src={product.thumbnail}
                              alt=""
                              fill
                              sizes="144px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="p-2">
                          <p className="truncate text-xs">{product.name}</p>
                          <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-xs">
                            <span className="font-semibold">
                              {formatCurrency(now)}
                            </span>
                            {onSale ? (
                              <>
                                <span className="text-[11px] text-ink-muted line-through">
                                  {formatCurrency(was)}
                                </span>
                                <span className="text-[11px] font-semibold text-emerald-700">
                                  -{Math.round(((was - now) / was) * 100)}%
                                </span>
                              </>
                            ) : null}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {items.length > 0 ? (
            <section className="m-5 border border-border-subtle bg-canvas p-4">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-lg">Bill summary</h3>
                <span className="text-xs text-ink-muted">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </div>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal</dt>
                  <dd>{formatCurrency(mrp)}</dd>
                </div>
                {savings > 0 ? (
                  <div className="flex justify-between font-medium text-emerald-700">
                    <dt>Total savings</dt>
                    <dd>-{formatCurrency(savings)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Shipping</dt>
                  <dd>
                    {shipping === 0 ? (
                      <span className="font-medium text-emerald-700">Free</span>
                    ) : (
                      formatCurrency(shipping)
                    )}
                  </dd>
                </div>
                <div className="mt-1 flex justify-between border-t border-border-subtle pt-3 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{formatCurrency(total)}</dd>
                </div>
              </dl>
              <p className="mt-2 text-xs text-ink-muted">
                Tax included. Coupons can be applied at checkout.
              </p>
              {shipping > 0 && awayFromFree > 0 ? (
                <p className="mt-3 bg-surface-warm px-3 py-2 text-xs text-ink-soft">
                  Add {formatCurrency(awayFromFree)} more for free shipping.
                </p>
              ) : null}
            </section>
          ) : null}
        </div>

        {items.length > 0 ? (
          <footer className="flex flex-col gap-3 border-t border-border-subtle px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <p className="flex items-baseline justify-between text-lg font-semibold">
              <span>Total:</span>
              <span>{formatCurrency(total)}</span>
            </p>
            <Link
              href="/cart"
              className="flex h-12 items-center justify-center border border-ink text-xs font-semibold tracking-[0.16em] text-ink uppercase hover:bg-surface-warm"
            >
              View cart
            </Link>
            <Link
              href="/checkout"
              className="flex h-12 items-center justify-center bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Checkout
            </Link>
          </footer>
        ) : null}
      </aside>
    </div>
  );
}
