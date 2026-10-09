'use client';

import { useEffect, useState } from 'react';
import type { CartItem } from './types';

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
