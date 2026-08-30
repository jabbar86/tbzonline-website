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
