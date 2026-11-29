import Link from 'next/link';
import { redirect } from 'next/navigation';
import { refreshOrderPayment } from '@/app/actions/checkout';
import { CheckAgain } from './check-again';
import { OrderFailed } from '@/components/order-failed';

export const dynamic = 'force-dynamic';

/**
 * Where Cashfree sends the customer back to. The status is re-read from
 * Cashfree here rather than taken from the query string, which the customer
 * controls and could simply edit.
 */
export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; key?: string }>;
}) {
  // A guest's return link carries the order's secret instead of a session.
  const { order, key } = await searchParams;

  if (!order) {
    return (
      <Shell title="We could not find that order">
        <p className="text-sm text-ink-muted">
          The link was missing an order reference.
        </p>
        <Actions guestKey={key} />
      </Shell>
    );
  }

  const result = await refreshOrderPayment(order, key);

  if ('error' in result) {
    return (
      <Shell title="We could not check that payment">
        <p className="text-sm text-ink-muted">{result.error}</p>
        <p className="mt-3 text-sm text-ink-muted">
          This says nothing about the payment itself. If money left your
          account it is still recorded against order {order} — try again, or
          open your orders in a moment.
        </p>
        <Actions retryOrder={order} guestKey={key} />
      </Shell>
    );
  }

  // A COD order is confirmed by its advance; the rest stays pending as cash.
  if (result.paymentStatus === 'paid' || result.advancePaidAt) {
    // Straight to the order itself rather than a dead-end confirmation: the
    // order page already carries the items, address, status and tracking a
    // customer wants next.
    redirect(
      key
        ? `/orders/${encodeURIComponent(result.orderNumber)}?key=${encodeURIComponent(key)}&paid=1`
        : `/account/orders/${result.id}?paid=1`,
    );
  }

  // Not placed: the payment failed, expired, or the last try was abandoned.
  // The bag was kept for exactly this, so send them back to order again.
  if (
    result.paymentStatus === 'failed' ||
    (result.paymentStatus === 'pending' && result.lastAttempt === 'failed')
  ) {
    redirect(`/cart?unpaid=${encodeURIComponent(result.orderNumber)}`);
  }

  if (result.paymentStatus === 'pending') {
    return (
      <Shell title="Payment not completed yet">
        <p className="text-sm text-ink-muted">
          Order {result.orderNumber} is still waiting on payment. If you have
          just paid, refresh this page in a few seconds — banks sometimes take a
          moment to confirm.
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          If you did not finish paying, go back to your bag and place the order
          again. Your items are still there.
        </p>
        <Actions retryOrder={result.orderNumber} guestKey={key} />
      </Shell>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-5 sm:py-16">
      <OrderFailed orderNumber={result.orderNumber}>
        The order was not paid, so nothing has been charged and the items are
        back in stock. Your bag is still here if you want to try again.
      </OrderFailed>
      <div className="flex justify-center">
        <Actions guestKey={key} />
      </div>
    </main>
  );
}

function Shell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-5">
      <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
      <div className="mt-4">{children}</div>
    </main>
  );
}

function Actions({
  retryOrder,
  guestKey,
}: {
  retryOrder?: string;
  /** Set for a guest, who has no account to see orders in. */
  guestKey?: string;
}) {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {guestKey ? null : (
        <Link
          href="/account/orders"
          className="inline-flex h-11 items-center bg-ink px-5 text-xs tracking-widest text-white uppercase"
        >
          View orders
        </Link>
      )}
      {retryOrder ? (
        <>
          <CheckAgain />
          <Link
            href={`/cart?unpaid=${encodeURIComponent(retryOrder)}`}
            className="inline-flex h-11 items-center border border-border-subtle px-5 text-xs tracking-widest uppercase"
          >
            Back to bag
          </Link>
        </>
      ) : (
        <Link
          href="/shop"
          className="inline-flex h-11 items-center border border-border-subtle px-5 text-xs tracking-widest uppercase"
        >
          Continue shopping
        </Link>
      )}
    </div>
  );
}
