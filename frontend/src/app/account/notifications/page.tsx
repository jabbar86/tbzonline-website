import Link from 'next/link';
import {
  getNotifications,
  markNotificationsRead,
} from '@/app/actions/notifications';
import { formatDate } from '@/lib/format';
import { safeHref } from '@/lib/safe-url';
import type { AppNotification } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const { rows, unread } = await getNotifications();

  async function markAllRead() {
    'use server';
    await markNotificationsRead();
  }

  return (
    <section className="border border-border-subtle bg-white p-5 sm:p-8">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Updates
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl sm:text-4xl">Notifications</h1>
        {unread > 0 ? (
          <form action={markAllRead}>
            <button
              type="submit"
              className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
            >
              Mark all read
            </button>
          </form>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <p className="mt-8 border border-dashed border-border-subtle bg-canvas px-5 py-10 text-center text-sm text-ink-muted">
          Nothing yet. Order updates and announcements will appear here.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {rows.map((row) => (
            <li key={row.id}>
              <Row notification={row} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Row({ notification }: { notification: AppNotification }) {
  const body = (
    <div
      className={`border p-4 ${
        notification.read
          ? 'border-border-subtle bg-white'
          : 'border-ink/25 bg-canvas'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold">{notification.title}</p>
        {notification.read ? null : (
          <span
            aria-label="Unread"
            className="mt-1.5 size-2 shrink-0 rounded-full bg-accent-ink"
          />
        )}
      </div>
      {notification.body ? (
        <p className="mt-1 text-sm text-ink-muted">{notification.body}</p>
      ) : null}
      <p className="mt-2 text-xs text-ink-muted">
        {formatDate(notification.publishAt)}
      </p>
    </div>
  );

  const href = safeHref(notification.link);
  return href ? (
    <Link href={href} className="block hover:opacity-90">
      {body}
    </Link>
  ) : (
    body
  );
}
