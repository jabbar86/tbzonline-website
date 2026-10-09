'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getRecommendations } from '@/app/actions/recommendations';
import { onCartDrawerOpen, setCartQty, useCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/format';
import type { CartItem, ProductCard } from '@/lib/types';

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
  // drawer (a product, checkout) closes it without any extra effect.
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
        aria-label="Cart"
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-canvas shadow-2xl transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-4 sm:px-5">
          <div className="flex items-center gap-3">
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close cart"
              className="text-ink-soft hover:text-ink"
            >
              <ArrowLeft className="size-5" />
            </button>
            <h2 className="font-display text-2xl">Cart</h2>
          </div>
          {shipping === 0 && count > 0 ? (
            <span className="flex items-center gap-1.5 rounded-sm bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
              <BadgeCheck className="size-3.5" aria-hidden />
              Free shipping on this order
            </span>
          ) : null}
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
              <p className="font-display text-xl">Your bag is empty</p>
              <Link
                href="/shop"
                className="inline-flex h-11 items-center bg-ink px-6 text-xs font-semibold tracking-[0.16em] text-white uppercase"
              >
                Continue shopping
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3 p-4 sm:p-5">
              {items.map((item) => {
                const was = wasPrice(item);
                const details = [
                  item.color,
                  item.size ? `Size ${item.size}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <li
                    key={`${item.productId}-${item.variantId ?? 'base'}`}
                    className="flex gap-3 border border-border-subtle bg-white p-3"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-surface-warm"
                    >
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : null}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link
                        href={`/product/${item.slug}`}
                        className="truncate font-display text-base"
                      >
                        {item.name}
                      </Link>
                      {details ? (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {details}
                        </p>
                      ) : null}
                      <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                        <p className="flex flex-wrap items-baseline gap-x-1.5">
                          <span className="text-sm font-semibold">
                            {formatCurrency(Number(item.price) * item.qty)}
                          </span>
                          {was ? (
                            <span className="text-xs text-ink-muted line-through">
                              {formatCurrency(was * item.qty)}
                            </span>
                          ) : null}
                        </p>
                        <div className="flex h-8 items-center border border-border-subtle">
                          <button
                            type="button"
                            onClick={() =>
                              setCartQty(
                                item.productId,
                                item.variantId,
                                item.qty - 1,
                              )
                            }
                            aria-label={
                              item.qty === 1
                                ? `Remove ${item.name}`
                                : `One less ${item.name}`
                            }
                            className="flex h-full w-8 items-center justify-center text-ink-soft hover:text-ink"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCartQty(
                                item.productId,
                                item.variantId,
                                item.qty + 1,
                              )
                            }
                            aria-label={`One more ${item.name}`}
                            className="flex h-full w-8 items-center justify-center text-ink-soft hover:text-ink"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {picks.length > 0 ? (
            <section className="px-4 pb-2 sm:px-5">
              <h3 className="font-display text-lg">Recommended for you</h3>
              <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-5 sm:px-5">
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
                        <div className="aspect-[3/4] overflow-hidden bg-surface-warm">
                          {product.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.thumbnail}
                              alt=""
                              className="size-full object-cover"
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
                                <span className="text-[11px] font-semibold text-accent-ink">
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
            <section className="m-4 border border-border-subtle bg-white p-4 sm:m-5">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-lg">Bill summary</h3>
                <span className="text-xs text-ink-muted">
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </div>
              <dl className="mt-3 flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Subtotal (MRP)</dt>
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
              {savings > 0 ? (
                <p className="mt-3 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                  You are saving {formatCurrency(savings)} on this order!
                </p>
              ) : null}
            </section>
          ) : null}

          <ul className="flex items-start justify-around gap-2 px-4 pt-1 pb-6 text-center text-[11px] leading-tight text-ink-muted sm:px-5">
            <li className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="size-6 stroke-[1.4]" aria-hidden />
              Secure
              <br />
              payments
            </li>
            <li className="flex flex-col items-center gap-1.5">
              <BadgeCheck className="size-6 stroke-[1.4]" aria-hidden />
              Made in
              <br />
              India
            </li>
            <li className="flex flex-col items-center gap-1.5">
              <Truck className="size-6 stroke-[1.4]" aria-hidden />
              {shippingFee === 0 ? 'Free' : 'Fast'}
              <br />
              shipping
            </li>
          </ul>
        </div>

        {items.length > 0 ? (
          <footer className="flex items-center justify-between gap-4 border-t border-border-subtle bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
            <div className="flex flex-col">
              <span className="text-xs text-ink-muted">Est. total</span>
              <span className="text-lg font-semibold">
                {formatCurrency(total)}
              </span>
              {savings > 0 ? (
                <span className="text-xs text-ink-muted line-through">
                  {formatCurrency(mrp + shipping)}
                </span>
              ) : null}
            </div>
            <Link
              href="/checkout"
              className="flex h-12 flex-1 items-center justify-between bg-ink px-5 text-xs font-semibold tracking-[0.16em] text-white uppercase sm:max-w-56"
            >
              Checkout
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </footer>
        ) : null}
      </aside>
    </div>
  );
}
