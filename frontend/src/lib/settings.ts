import { cache } from 'react';
import { publicFetch } from '@/lib/api';
import type { ShopSettings } from '@/lib/types';

export const STORE_ADDRESS =
  'Noor E Roshan Complex, Adajan Patiya, Surat, Gujarat 395009';

export const STORE_MOBILE = '+91 76229 65994';
export const CUSTOMER_CARE_PHONE = '+91 93161 48760';
export const WHATSAPP_NUMBER = '+91 70162 90743';

// wa.me rather than a Business short link: only wa.me honours ?text=.
export const WHATSAPP_CHAT_URL = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}`;

/** Opens the address in Google Maps (the app on phones). */
export function googleMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/** Keyless Google Maps embed for an iframe. */
export function googleMapsEmbedUrl(address: string): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}

export function whatsappChatUrl(value?: string | null): string {
  if (value && /(whatsapp\.com|wa\.me)\//i.test(value)) return value;
  return WHATSAPP_CHAT_URL;
}

export const getShopSettings = cache(async () => {
  return publicFetch<ShopSettings>('/store/settings').catch(() => null);
});

/**
 * Days after delivery in which a manufacturing-defect exchange can be raised.
 * Shared by the policy page and the order page so the two cannot disagree.
 */
export const EXCHANGE_WINDOW_DAYS = 7;
