import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { ApiError, publicFetch } from '@/lib/api';
import { OrderView } from '@/components/order-view';
import { ReviewPopup } from '@/components/review-invite';
import { SESSION_COOKIE } from '@/lib/session';
import type { CustomerOrderDetail } from '@/lib/types';

export const dynamic = 'force-dynamic';

// A private order link: never index it.
export const metadata: Metadata = {
  title: 'Your order',
  robots: { index: false, follow: false },
};

/**
 * The order page for a shopper who checked out without an account. The link
 * comes from their confirmation and update emails, and the key in it is the
 * order's secret: the order number alone is sequential and guessable.
 */
export default async function GuestOrderPage({
  params,
  searchParams,
}: PageProps<'/orders/[orderNumber]'>) {
  const { orderNumber } = await params;
  const { key, paid } = await searchParams;
  const secret = typeof key === 'string' ? key : '';

  let order: CustomerOrderDetail | null = null;
  if (secret) {
    try {
      order = await publicFetch<CustomerOrderDetail>(
        `/store/guest/orders/${encodeURIComponent(orderNumber)}?key=${encodeURIComponent(secret)}`,
      );
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-5">
        <h1 className="font-display text-3xl sm:text-4xl">
          We could not open this order
        </h1>
        <p className="mt-4 text-sm text-ink-muted">
          The link may be incomplete. Open it again from your order email, or
          get in touch with the order number and we will help.
        </p>
        <Link
          href="/contact"
          className="mt-8 inline-flex h-11 items-center bg-ink px-5 text-xs tracking-widest text-white uppercase"
        >
          Contact us
        </Link>
      </main>
    );
  }

  const signedIn = Boolean((await cookies()).get(SESSION_COOKIE)?.value);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-5 sm:py-12">
      <OrderView
        order={order}
        guestKey={secret}
        justPaid={paid === '1'}
        extras={
          <>
            {paid === '1' && order.status !== 'cancelled' ? (
              <ReviewPopup
                orderKey={order.orderNumber}
                items={order.items}
                signedIn={signedIn}
              />
            ) : null}
            <aside className="mt-6 border border-border-subtle bg-canvas p-4 text-sm text-ink-soft">
              <p>
                <strong className="text-ink">
                  Keep all your orders in one place.
                </strong>{' '}
                Create an account with the email you used for this order. Once
                you confirm it, this order and any others appear in your
                account.
              </p>
              <Link
                rel="nofollow"
                href="/register"
                className="mt-3 inline-block text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
              >
                Create an account →
              </Link>
            </aside>
          </>
        }
      />
    </main>
  );
}
