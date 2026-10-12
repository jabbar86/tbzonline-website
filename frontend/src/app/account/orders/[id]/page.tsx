import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, apiFetch } from '@/lib/api';
import { OrderView } from '@/components/order-view';
import { formatDate } from '@/lib/format';
import {
  EXCHANGE_WINDOW_DAYS,
  getShopSettings,
  whatsappChatUrl,
} from '@/lib/settings';
import type {
  CustomerOrderDetail,
  ShopSettings,
} from '@/lib/types';

export default async function OrderDetailPage({
  params,
  searchParams,
}: PageProps<'/account/orders/[id]'>) {
  const { id } = await params;
  const { paid } = await searchParams;
  const justPaid = paid === '1';

  let order: CustomerOrderDetail;
  try {
    order = await apiFetch<CustomerOrderDetail>(`/store/orders/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const settings = await getShopSettings();
  const exchange = exchangeWindow(
    order,
    settings?.exchangePolicy?.windowDays ?? EXCHANGE_WINDOW_DAYS,
  );

  return (
    <OrderView
      order={order}
      justPaid={justPaid}
      back={{ href: '/account/orders', label: 'All orders' }}
      extras={
        <>
          {order.status === 'delivered' ? <ReviewInvite order={order} /> : null}
          {exchange ? (
            <ExchangeWindow
              {...exchange}
              requestUrl={exchangeRequestUrl(order, settings)}
            />
          ) : null}
        </>
      }
    />
  );
}

/**
 * The clock starts when the order was marked delivered, so the date comes from
 * the status history rather than from when the order was placed. Read here, in
 * the request path, rather than inside the component.
 */
function exchangeWindow(
  order: CustomerOrderDetail,
  windowDays: number,
): { closesAt: string; daysLeft: number; windowDays: number } | null {
  if (order.status !== 'delivered') {
    return null;
  }

  const deliveredAt = order.statusHistory.find(
    (entry) => entry.status === 'delivered',
  )?.createdAt;

  if (!deliveredAt) {
    return null;
  }

  const closesAt = new Date(deliveredAt);
  closesAt.setDate(closesAt.getDate() + windowDays);

  return {
    windowDays,
    closesAt: closesAt.toISOString(),
    daysLeft: Math.ceil(
      (closesAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000),
    ),
  };
}

/**
 * Opens a chat with the order already quoted. There is no in-app exchange
 * request yet — every case is reviewed by hand — so this hands off with as
 * much context prefilled as the link format allows.
 */
/**
 * Asked only once the order is delivered. Review requests land best a few days
 * after the customer actually has the piece — and the API refuses a review
 * from anyone who has not taken delivery, so inviting one earlier would just
 * lead to a rejected form.
 */
function ReviewInvite({ order }: { order: CustomerOrderDetail }) {
  const reviewable = order.items.filter((item) => item.productSlug);

  if (reviewable.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 border border-border-subtle bg-canvas p-5">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Your opinion
      </p>
      <p className="mt-2 text-sm text-ink-soft">
        How was it? A short review helps the next customer decide.
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {reviewable.map((item) => (
          <li key={item.id}>
            <Link
              href={`/product/${item.productSlug}#reviews`}
              className="inline-flex h-10 max-w-full items-center border border-border-subtle bg-white px-4 text-xs font-semibold tracking-[0.12em] uppercase hover:border-ink"
            >
              <span className="truncate">Review {item.productName}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function exchangeRequestUrl(
  order: CustomerOrderDetail,
  settings: ShopSettings | null,
): string {
  const items = order.items
    .map((item) => `${item.productName} x${item.qty}`)
    .join(', ');

  const message = `Hi, I would like to request an exchange for order ${order.orderNumber} (${items}). The piece has a manufacturing defect and I have the unboxing video.`;

  // The WhatsApp number, not the customer-care line: they differ.
  const base = whatsappChatUrl(settings?.whatsapp);
  const digits = base.match(/wa\.me\/(\d+)/)?.[1] ?? '';

  // wa.me is the only form that reliably prefills. A Business short link
  // ignores ?text=, so the customer gets an empty chat and the order number
  // from the page instead — hence it is shown beside the button.
  if (digits.length >= 10) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }

  return `${base}${base.includes('?') ? '&' : '?'}text=${encodeURIComponent(message)}`;
}

function ExchangeWindow({
  closesAt,
  daysLeft,
  windowDays,
  requestUrl,
}: {
  closesAt: string;
  daysLeft: number;
  windowDays: number;
  requestUrl: string;
}) {
  const open = daysLeft > 0;

  return (
    <div className="mt-6 border border-border-subtle bg-canvas p-5">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Exchange
      </p>

      {open ? (
        <>
          <p className="mt-2 text-sm text-ink-soft">
            <strong>
              {daysLeft} day{daysLeft === 1 ? '' : 's'} left
            </strong>{' '}
            to request an exchange for a manufacturing defect — until{' '}
            {formatDate(closesAt)}.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Have your unboxing video ready: we cannot process an exchange
            without it, and it cannot be filmed after the parcel is open.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={requestUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center bg-ink px-5 text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Request an exchange
            </a>
            <Link
              href="/exchange-policy"
              className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
            >
              Read the policy →
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-ink-soft">
            The {windowDays}-day exchange window closed on{' '}
            {formatDate(closesAt)}.
          </p>
          <Link
            href="/exchange-policy"
            className="mt-3 inline-block text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
          >
            Read the policy →
          </Link>
        </>
      )}
    </div>
  );
}


