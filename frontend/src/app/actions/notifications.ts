'use server';

import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api';
import type { AppNotification } from '@/lib/types';

export interface NotificationFeed {
  rows: AppNotification[];
  unread: number;
}

const EMPTY: NotificationFeed = { rows: [], unread: 0 };

/**
 * Never redirects and never throws: this runs in the header on every page, so
 * a signed-out visitor or a hiccup must not take the page down with it.
 */
export async function getNotifications(): Promise<NotificationFeed> {
  return apiFetch<NotificationFeed>(
    '/store/notifications',
    { method: 'GET' },
    { authRedirect: false },
  ).catch(() => EMPTY);
}

export async function markNotificationsRead(
  notificationId?: string,
): Promise<void> {
  await apiFetch(
    '/store/notifications/read',
    {
      method: 'POST',
      body: JSON.stringify(notificationId ? { notificationId } : {}),
    },
    { authRedirect: false },
  ).catch(() => undefined);

  revalidatePath('/account/notifications');
}
