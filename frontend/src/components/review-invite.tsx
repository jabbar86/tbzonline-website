'use client';

import Link from 'next/link';
import { useState } from 'react';

type ReviewableItem = {
  id: string;
  productSlug: string | null;
  productName: string;
};

/**
 * An optional invite to review what was ordered. Shown once the order is
 * delivered, and on the success page right after an order is placed: there
 * it is plainly optional and can be dismissed. The links open the product's
 * review form, which asks a signed-out shopper to sign in first.
 */
export function ReviewInvite({
  items,
  justPlaced = false,
}: {
  items: ReviewableItem[];
  justPlaced?: boolean;
}) {
  const [dismissed, setDismissed] = useState(false);
  const reviewable = items.filter(
    (item, index, all) =>
      item.productSlug &&
      all.findIndex((other) => other.productSlug === item.productSlug) ===
        index,
  );

  if (dismissed || reviewable.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 border border-border-subtle bg-canvas p-5">
      <div className="flex items-start justify-between gap-4">
        <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
          {justPlaced ? 'Your opinion · optional' : 'Your opinion'}
        </p>
        {justPlaced ? (
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="text-xs text-ink-muted underline hover:text-ink"
          >
            Maybe later
          </button>
        ) : null}
      </div>
      <p className="mt-2 text-sm text-ink-soft">
        {justPlaced
          ? 'Loved choosing it? Rate the piece now if you like, or come back once it arrives.'
          : 'How was it? A short review helps the next customer decide.'}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {reviewable.map((item) => (
          <li key={item.id} className="max-w-full">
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
