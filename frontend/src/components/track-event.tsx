'use client';

import { useEffect, useRef } from 'react';
import { cartParams, track, trackOnce } from '@/lib/analytics';
import type { CartItem } from '@/lib/types';

/**
 * Sends one GA event when the page shows (view_item, view_item_list,
 * search, purchase...). With `once`, never again for that key in this
 * browser, so a reloaded order page does not count a sale twice.
 */
export function TrackEvent({
  event,
  params,
  once,
}: {
  event: string;
  params: Record<string, unknown>;
  once?: string;
}) {
  const payload = JSON.stringify(params);
  // One send per distinct event, even when an effect runs twice.
  const sent = useRef('');
  useEffect(() => {
    const signature = `${event}:${payload}`;
    if (sent.current === signature) return;
    sent.current = signature;
    const data = JSON.parse(payload) as Record<string, unknown>;
    if (once) trackOnce(once, event, data);
    else track(event, data);
  }, [event, payload, once]);
  return null;
}

/** Sends a bag event (view_cart, begin_checkout) once the bag has loaded. */
export function useTrackBag(event: string, items: CartItem[]): void {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || items.length === 0) return;
    sent.current = true;
    track(event, cartParams(items));
  }, [event, items]);
}
