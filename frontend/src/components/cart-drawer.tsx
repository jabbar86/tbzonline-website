'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { onCartDrawerOpen, setCartQty, useCart } from '@/lib/cart';
import { formatCurrency } from '@/lib/format';

export function CartDrawer() {
  // Remembered as the page it was opened on, so following a link inside the
  // drawer (a product, the cart, checkout) closes it without an extra effect.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const { items, subtotal } = useCart();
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

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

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
                    className="h-24 w-[4.5rem] shrink-0 overflow-hidden bg-surface-warm"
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
        </div>

        {items.length > 0 ? (
          <footer className="flex flex-col gap-3 border-t border-border-subtle px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <p className="flex items-baseline justify-between text-lg font-semibold">
              <span>Subtotal:</span>
              <span>{formatCurrency(subtotal)}</span>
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
