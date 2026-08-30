import { cache } from 'react';
import { publicFetch } from '@/lib/api';
import type { ShopSettings } from '@/lib/types';

export const STORE_ADDRESS =
  'Noor E Roshan Complex, Adajan Patiya, Surat, Gujarat 395009';

export const WHATSAPP_CHAT_URL =
  'https://api.whatsapp.com/message/VSWPLSL3DAXNN1?autoload=1&app_absent=0';

export function whatsappChatUrl(value?: string | null): string {
  if (value && /whatsapp\.com/i.test(value)) return value;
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
