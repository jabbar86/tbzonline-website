import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, apiFetch } from '@/lib/api';
import { ClearBagOnPaid } from './clear-bag';
import { formatCurrency, formatDate } from '@/lib/format';
import { safeHref } from '@/lib/safe-url';
import {
  EXCHANGE_WINDOW_DAYS,
  getShopSettings,
  whatsappChatUrl,
} from '@/lib/settings';
import type {
  CustomerOrderDetail,
  OrderShipment,
  ShopSettings,
} from '@/lib/types';

/** The journey a parcel takes, in order. Cancelled sits outside it. */
const STAGES = [
  { key: 'pending', label: 'Placed' },
  { key: 'processing', label: 'Preparing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'in_transit', label: 'In transit' },
  { key: 'delivered', label: 'Delivered' },
] as const;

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

  const cancelled = order.status === 'cancelled';
  const advance = Number(order.advanceAmount ?? 0);
  const cashDue = Number(order.total) - advance;
  const settings = await getShopSettings();
  const exchange = exchangeWindow(
    order,
    settings?.exchangePolicy?.windowDays ?? EXCHANGE_WINDOW_DAYS,
  );
  const reached = STAGES.findIndex((stage) => stage.key === order.status);

  return (
    <section className="border border-border-subtle bg-white p-5 sm:p-8">
      <Link
        href="/account/orders"
        className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
      >
        ← All orders
      </Link>

      {justPaid ? (
        <>
          <ClearBagOnPaid />
          <p className="mt-4 border border-accent-ink/30 bg-canvas px-4 py-3 text-sm text-ink-soft">
            {advance > 0 ? (
              <>
                <strong>Advance received.</strong> Your COD order is confirmed.
                Please keep {formatCurrency(cashDue)} ready in cash for
                delivery — everything about it is below.
              </>
            ) : (
              <>
                <strong>Payment received.</strong> Your order is confirmed and
                moving to dispatch — everything about it is below.
              </>
            )}
          </p>
        </>
      ) : null}

      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">
            {order.orderNumber}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Placed {formatDate(order.placedAt)} · {formatCurrency(order.total)}
          </p>
        </div>
        <span className="border border-border-subtle bg-canvas px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
          {order.status.replaceAll('_', ' ')}
        </span>
      </div>

      {order.shipments.length > 0 ? (
        <Tracking shipments={order.shipments} />
      ) : null}

      {order.status === 'delivered' ? <ReviewInvite order={order} /> : null}

      {exchange ? (
        <ExchangeWindow
          {...exchange}
          requestUrl={exchangeRequestUrl(order, settings)}
        />
      ) : null}

      {cancelled ? (
        <p className="mt-8 border border-border-subtle bg-canvas p-4 text-sm text-ink-muted">
          This order was cancelled. Nothing was charged, and any reserved stock
          has been returned.
        </p>
      ) : (
        <Progress reached={reached} />
      )}

      <Section title="Items">
        <ul className="flex flex-col gap-3">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 text-sm">
              <span className="min-w-0">
                <span className="break-words">{item.productName}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">
                  {[item.size ? `Size ${item.size}` : null, item.sku]
                    .filter(Boolean)
                    .join(' · ')}
                  {' · '}Qty {item.qty}
                </span>
              </span>
              <span className="shrink-0">{formatCurrency(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 flex flex-col gap-1.5 border-t border-border-subtle pt-4 text-sm">
          <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
          <Row
            label="Shipping"
            value={
              Number(order.shippingFee) === 0
                ? 'Free'
                : formatCurrency(order.shippingFee)
            }
          />
          <Row label="Total" value={formatCurrency(order.total)} strong />
        </dl>
      </Section>

      {order.shippingAddress ? (
        <Section title="Delivering to">
          <address className="text-sm text-ink-soft not-italic">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? (
              <>
                <br />
                {order.shippingAddress.line2}
              </>
            ) : null}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
            {order.shippingAddress.pincode}
            <br />
            {order.shippingAddress.phone}
          </address>
        </Section>
      ) : null}

      <Section title="Payment">
        <p className="text-sm text-ink-soft">
          {order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Paid online'} ·{' '}
          <span className="uppercase">{order.paymentStatus}</span>
        </p>
        {advance > 0 ? (
          <dl className="mt-3 flex flex-col gap-1.5 text-sm">
            <Row
              label={order.advancePaidAt ? 'Advance paid' : 'Advance due'}
              value={formatCurrency(advance)}
            />
            <Row label="Cash on delivery" value={formatCurrency(cashDue)} />
          </dl>
        ) : null}
      </Section>

      {order.statusHistory.length > 0 ? (
        <Section title="History">
          <ol className="flex flex-col gap-3">
            {order.statusHistory.map((entry, index) => (
              <li key={`${entry.status}-${index}`} className="text-sm">
                <p className="font-semibold">
                  {entry.status.replaceAll('_', ' ')}
                </p>
                <p className="text-xs text-ink-muted">
                  {formatDate(entry.createdAt)}
                  {entry.note ? ` · ${entry.note}` : ''}
                </p>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}
    </section>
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

function Tracking({ shipments }: { shipments: OrderShipment[] }) {
  return (
    <div className="mt-6 flex flex-col gap-4 border border-accent-ink/30 bg-canvas p-5">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Tracking
      </p>
      {shipments.map((shipment) => {
        const trackingHref = safeHref(shipment.trackingUrl);
        return (
        <div key={shipment.id} className="flex flex-col gap-1.5">
          <p className="text-sm">
            {shipment.courierPartner ?? 'Courier'}
            {shipment.trackingId ? (
              <>
                {' · '}
                <span className="font-semibold">{shipment.trackingId}</span>
              </>
            ) : null}
          </p>
          {shipment.dispatchedAt ? (
            <p className="text-xs text-ink-muted">
              Dispatched {formatDate(shipment.dispatchedAt)}
            </p>
          ) : null}
          {trackingHref ? (
            <a
              href={trackingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex h-10 w-fit items-center bg-ink px-4 text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Track parcel
            </a>
          ) : null}
        </div>
        );
      })}
    </div>
  );
}

function Progress({ reached }: { reached: number }) {
  return (
    <ol className="mt-8 grid grid-cols-5 gap-1.5 sm:gap-2">
      {STAGES.map((stage, index) => {
        const done = reached >= index && reached !== -1;
        return (
          <li key={stage.key} className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className={`h-1 w-full ${done ? 'bg-ink' : 'bg-border-subtle'}`}
            />
            <span
              className={`text-[10px] leading-tight tracking-wide uppercase sm:text-xs ${
                done ? 'text-ink' : 'text-ink-muted'
              }`}
            >
              {stage.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-8 border-t border-border-subtle pt-6">
      <h2 className="mb-3 text-xs font-semibold tracking-[0.16em] text-ink-muted uppercase">
        {title}
      </h2>
      {children}
    </div>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${strong ? 'text-base font-semibold' : ''}`}
    >
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
