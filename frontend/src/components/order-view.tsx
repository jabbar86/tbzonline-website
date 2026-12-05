import Link from 'next/link';
import type { ReactNode } from 'react';
import { ClearBagOnPaid } from '@/components/clear-bag';
import { TrackEvent } from '@/components/track-event';
import { CancelOrder } from '@/components/cancel-order';
import { OrderCelebration } from '@/components/order-celebration';
import { CURRENCY, variantLabel } from '@/lib/analytics';
import { formatCurrency, formatDate } from '@/lib/format';
import { safeHref } from '@/lib/safe-url';
import type { CustomerOrderDetail, OrderShipment } from '@/lib/types';

/** The journey a parcel takes, in order. Cancelled sits outside it. */
const STAGES = [
  { key: 'pending', label: 'Placed' },
  { key: 'processing', label: 'Preparing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'in_transit', label: 'In transit' },
  { key: 'delivered', label: 'Delivered' },
] as const;

/**
 * One order as a customer sees it: status, progress, tracking, items,
 * address, payment and history. Shared by the account order page and the
 * order link a guest gets by email; each adds its own extras (reviews and
 * exchanges need an account).
 */
export function OrderView({
  order,
  justPaid = false,
  back,
  extras,
  guestKey,
}: {
  order: CustomerOrderDetail;
  /** A guest's order-link secret, for cancelling without an account. */
  guestKey?: string;
  justPaid?: boolean;
  back?: { href: string; label: string };
  extras?: ReactNode;
}) {
  const cancelled = order.status === 'cancelled';
  // What reached us online: the whole order if prepaid, else the COD advance.
  const paidOnline =
    order.paymentStatus === 'paid'
      ? Number(order.total)
      : order.advancePaidAt
        ? Number(order.advanceAmount ?? 0)
        : 0;
  const advance = Number(order.advanceAmount ?? 0);
  const cashDue = Number(order.total) - advance;
  // New COD orders pay a charge on top; older ones paid an advance out of
  // the total, and keep that wording.
  const codFee = Number(order.codFee ?? 0);
  const paidLabel = codFee > 0 ? 'COD charge' : 'Advance';
  const reached = STAGES.findIndex((stage) => stage.key === order.status);

  return (
    <section className="border border-border-subtle bg-white p-5 sm:p-8">
      {back ? (
        <Link
          href={back.href}
          className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
        >
          ← {back.label}
        </Link>
      ) : null}

      {justPaid ? (
        <>
          <ClearBagOnPaid />
          {/* The sale, once per order, as it is confirmed paid (or its
              COD charge is). Value is the full order, cash part included. */}
          <TrackEvent
            event="purchase"
            once={`purchase_${order.orderNumber}`}
            params={{
              transaction_id: order.orderNumber,
              currency: CURRENCY,
              value: Number(order.total),
              shipping: Number(order.shippingFee ?? 0),
              payment_type:
                order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online',
              items: order.items.map((item) => ({
                item_id: item.productId ?? item.sku ?? item.productName,
                item_name: item.productName,
                item_variant: variantLabel(null, item.size),
                price: Number(item.unitPrice),
                quantity: item.qty,
              })),
            }}
          />
          <OrderCelebration orderNumber={order.orderNumber}>
            {advance > 0 ? (
              <>
                <strong>{paidLabel} received.</strong> Your COD order is
                confirmed. Please keep {formatCurrency(cashDue)} ready in cash
                for delivery — everything about it is below.
              </>
            ) : (
              <>
                <strong>Payment received.</strong> Your order is confirmed and
                moving to dispatch — everything about it is below.
              </>
            )}
          </OrderCelebration>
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

      {order.shipsBy ? (
        <p className="mt-6 border border-border-subtle bg-canvas px-4 py-3 text-sm text-ink-soft">
          {order.shipsBy >= todayInIndia() ? (
            <>
              <strong className="text-ink">
                Expected to ship by {shipsByLabel(order.shipsBy)}.
              </strong>{' '}
              We pack orders Monday to Saturday (excluding public holidays) and
              will email you the tracking details as soon as it is on the way.
            </>
          ) : (
            // Past the promised day: say so plainly rather than show a date
            // that has already gone.
            <>
              <strong className="text-ink">
                Your order is taking a little longer than usual to pack.
              </strong>{' '}
              We will email you the tracking details as soon as it ships.
            </>
          )}
        </p>
      ) : null}

      {order.shipments.length > 0 ? (
        <Tracking shipments={order.shipments} />
      ) : null}

      {order.canCancel ? (
        <CancelOrder
          orderId={order.id}
          orderNumber={order.orderNumber}
          guestKey={guestKey}
          codCharge={advance > 0 ? formatCurrency(advance) : null}
        />
      ) : null}

      {extras}

      {cancelled ? (
        <p className="mt-8 border border-border-subtle bg-canvas p-4 text-sm text-ink-muted">
          {order.paymentMethod === 'cod' && advance > 0
            ? `This order was cancelled. The ${formatCurrency(advance)} COD charge paid online is non-refundable, and no cash will be collected.`
            : paidOnline > 0
              ? 'This order was cancelled. Please get in touch if you have any questions about it.'
              : 'This order was cancelled. Nothing was charged, and any reserved stock has been returned.'}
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
          {codFee > 0 ? (
            <Row
              label="Cash on delivery charge"
              value={formatCurrency(codFee)}
            />
          ) : null}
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
              label={`${paidLabel} ${order.advancePaidAt ? 'paid' : 'due'}`}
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

/** "Fri, 13 Nov" for a YYYY-MM-DD date. */
function shipsByLabel(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** Today's date (YYYY-MM-DD) in India. */
function todayInIndia(): string {
  return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
}
