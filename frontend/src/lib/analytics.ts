import type { CartItem } from './types';

/**
 * Google Analytics 4 ecommerce events. Names and fields follow GA4's
 * recommended events, so the Monetisation and funnel reports fill in on
 * their own: https://developers.google.com/analytics/devguides/collection/ga4/ecommerce
 *
 * Events go to the same dataLayer queue gtag reads, so one fired before the
 * GA script has loaded is sent once it does. With no GA id set nothing ever
 * reads the queue and the events go nowhere.
 */

export type GaItem = {
  item_id: string;
  item_name: string;
  item_variant?: string;
  item_category?: string;
  price: number;
  quantity: number;
  discount?: number;
  index?: number;
  item_list_name?: string;
};

type Params = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export const CURRENCY = 'INR';

export function track(event: string, params: Params = {}): void {
  if (typeof window === 'undefined') return;
  try {
    window.dataLayer = window.dataLayer || [];
    // gtag reads Arguments objects, not plain arrays.
    const gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    } as (...args: unknown[]) => void;
    gtag('event', event, params);
  } catch {
    // Analytics must never break the shop.
  }
}

/** Sends an event once per browser for a given key (e.g. a purchase). */
export function trackOnce(key: string, event: string, params: Params): void {
  const storageKey = `tbz_ga_${key}`;
  try {
    if (window.localStorage.getItem(storageKey)) return;
    window.localStorage.setItem(storageKey, '1');
  } catch {
    // No storage: send it anyway; a rare duplicate beats a lost purchase.
  }
  track(event, params);
}

/** "Maroon / M" from a colour and a size. */
export function variantLabel(
  color?: string | null,
  size?: string | null,
): string | undefined {
  return [color, size].filter(Boolean).join(' / ') || undefined;
}

export function cartItemToGa(item: CartItem, quantity = item.qty): GaItem {
  const price = Number(item.price);
  const compareAt = Number(item.compareAt ?? 0);
  return {
    item_id: item.productId,
    item_name: item.name,
    item_variant: variantLabel(item.color, item.size),
    price,
    quantity,
    ...(compareAt > price ? { discount: compareAt - price } : {}),
  };
}

/** currency, value and items for a set of bag lines. */
export function cartParams(items: CartItem[]): Params {
  return {
    currency: CURRENCY,
    value: items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0),
    items: items.map((item) => cartItemToGa(item)),
  };
}
