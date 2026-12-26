import { cache } from 'react';
import { publicFetch } from '@/lib/api';
import type { ShopSettings } from '@/lib/types';

// The legal name behind TBZ Online (sole proprietor, as on the PAN). The
// payment gateway's KYC check looks for it on the site.
export const LEGAL_NAME = 'DABHOIWALA FILZAPARVIN ANISH';

export const STORE_ADDRESS =
  'Noor E Roshan Complex, Adajan Patiya, Surat, Gujarat 395009';

// One number for calls and WhatsApp.
export const CUSTOMER_CARE_PHONE = '+91 93161 48760';
export const WHATSAPP_NUMBER = '+91 93161 48760';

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

const WHATSAPP_HOSTS = new Set([
  'wa.me',
  'api.whatsapp.com',
  'whatsapp.com',
  'www.whatsapp.com',
]);

/** The admin-set chat link, if it is an https WhatsApp URL; else our own. */
export function whatsappChatUrl(value?: string | null): string {
  if (!value) return WHATSAPP_CHAT_URL;
  try {
    const url = new URL(value.trim());
    if (url.protocol === 'https:' && WHATSAPP_HOSTS.has(url.hostname)) {
      return url.toString();
    }
  } catch {
    // fall through
  }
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
