'use client';

import { useEffect, useState } from 'react';
import { currentCartProducts } from '@/app/actions/cart';
import type { CartItem, ProductDetail } from './types';

const STORAGE_KEY = 'tbz_cart';

export function readCart(): CartItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('tbz-cart'));
}

export function addToCart(item: CartItem): void {
  const items = readCart();
  const index = items.findIndex(
    (row) =>
      row.productId === item.productId && row.variantId === item.variantId,
  );

  if (index >= 0) {
    items[index] = { ...items[index], qty: items[index].qty + item.qty };
  } else {
    items.push(item);
  }

  writeCart(items);
}

const OPEN_EVENT = 'tbz-cart-open';

/** Slides the cart drawer in from wherever it is mounted (the store shell). */
export function openCartDrawer(): void {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onCartDrawerOpen(listener: () => void): () => void {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}

function sameLine(row: CartItem, productId: string, variantId?: string) {
  return row.productId === productId && row.variantId === variantId;
}

/** Sets a line's quantity; 0 or less removes the line. */
export function setCartQty(
  productId: string,
  variantId: string | undefined,
  qty: number,
): void {
  const items = readCart();
  writeCart(
    qty <= 0
      ? items.filter((row) => !sameLine(row, productId, variantId))
      : items.map((row) =>
          sameLine(row, productId, variantId) ? { ...row, qty } : row,
        ),
  );
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(readCart());
    sync();
    window.addEventListener('tbz-cart', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('tbz-cart', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0,
  );

  return { items, count, subtotal, setItems };
}

const same = (left?: string | null, right?: string | null) =>
  (left ?? '').trim().toLowerCase() === (right ?? '').trim().toLowerCase();

/**
 * Brings the bag up to date with the live catalog: current price and
 * compare-at price, and the size's current variant id. A size that was
 * re-saved in the admin, or a line added before prices were stored, no
 * longer shows stale numbers or fails at checkout, and two lines that now
 * point at the same size are merged. Gone products and sizes are dropped,
 * since checkout would refuse them anyway.
 */
export async function syncCart(): Promise<void> {
  const items = readCart();
  if (items.length === 0) return;

  let products: Record<string, ProductDetail | null>;
  try {
    products = await currentCartProducts(items.map((item) => item.slug));
  } catch {
    return;
  }

  const next: CartItem[] = [];
  for (const item of items) {
    const product = products[item.slug];
    let line: CartItem | null = item;

    if (product === null) {
      line = null;
    } else if (product) {
      const variants = product.variants ?? [];
      // Same id, else the same colour and size, else (for a one-colour
      // piece whose colour was renamed) the same size.
      const oneColour =
        new Set(variants.map((row) => (row.color ?? '').toLowerCase())).size <= 1;
      const variant =
        variants.find((row) => row.id === item.variantId) ??
        variants.find(
          (row) => same(row.size, item.size) && same(row.color, item.color),
        ) ??
        (oneColour ? variants.find((row) => same(row.size, item.size)) : null) ??
        null;

      if (variants.length > 0 && !variant) {
        line = null;
      } else {
        line = {
          ...item,
          productId: product.id,
          name: product.name,
          price: variant?.priceOverride ?? product.sellingPrice,
          compareAt: product.compareAtPrice,
          variantId: variant?.id,
          size: variant?.size ?? item.size ?? null,
          color: variant?.color ?? item.color ?? null,
        };
      }
    }

    if (!line) continue;
    const twin = next.find(
      (row) =>
        row.productId === line.productId && row.variantId === line.variantId,
    );
    if (twin) twin.qty += line.qty;
    else next.push(line);
  }

  // Only when something changed, so an up-to-date bag does not re-render.
  if (JSON.stringify(next) !== JSON.stringify(readCart())) writeCart(next);
}

/** Runs syncCart once when a page that shows the bag mounts. */
export function useCartSync(): void {
  useEffect(() => {
    void syncCart();
  }, []);
}
