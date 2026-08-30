import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import type { CustomerOrder } from '@/lib/types';

export default async function OrdersPage() {
  const { rows } = await apiFetch<{ rows: CustomerOrder[] }>('/store/orders');

  return (
    <section className="border border-border-subtle bg-white p-5 sm:p-8">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Orders
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">My orders</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Track purchases placed with your account.
      </p>

      {rows.length === 0 ? (
        <Empty
          text="No orders yet."
          href="/shop"
          label="Start shopping"
        />
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {rows.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="block border border-border-subtle bg-canvas p-5 transition-colors hover:border-ink focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="mt-1 text-sm text-ink-muted">
                      {formatDate(order.placedAt)} ·{' '}
                      {formatCurrency(order.total)}
                    </p>
                  </div>
                  <StatusPill status={order.status} />
                </div>
                <p className="mt-3 text-sm text-ink-soft">
                  {order.items
                    .map((item) => `${item.productName} × ${item.qty}`)
                    .join(', ')}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs tracking-wide text-ink-muted uppercase">
                    {order.paymentMethod === 'cod'
                      ? 'Cash on delivery'
                      : order.paymentMethod}
                  </p>
                  <span className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
                    View details →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StatusPill({ status }: { status: string }) {
  return (
    <span className="border border-border-subtle bg-white px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-ink-soft uppercase">
      {status.replaceAll('_', ' ')}
    </span>
  );
}

function Empty({
  text,
  href,
  label,
}: {
  text: string;
  href: string;
  label: string;
}) {
  return (
    <div className="mt-8 border border-dashed border-border-subtle bg-canvas px-5 py-10 text-center">
      <p className="text-sm text-ink-muted">{text}</p>
      <Link
        href={href}
        className="mt-4 inline-block text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
      >
        {label}
      </Link>
    </div>
  );
}
