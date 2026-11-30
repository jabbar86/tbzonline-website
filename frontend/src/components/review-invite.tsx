'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type ReviewableItem = {
  id: string;
  productSlug: string | null;
  productName: string;
};

/** One button per product, even when an order has it in two sizes. */
function reviewableOf(items: ReviewableItem[]) {
  return items.filter(
    (item, index, all) =>
      item.productSlug &&
      all.findIndex((other) => other.productSlug === item.productSlug) ===
        index,
  );
}

/** The review form, behind sign-in when the shopper is not signed in. */
function reviewHref(slug: string | null, signedIn: boolean) {
  const target = `/product/${slug}#reviews`;
  return signedIn ? target : `/login?next=${encodeURIComponent(target)}`;
}

function ReviewLinks({
  items,
  signedIn,
}: {
  items: ReviewableItem[];
  signedIn: boolean;
}) {
  return (
    <ul className="mt-4 flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            rel={signedIn ? undefined : 'nofollow'}
            href={reviewHref(item.productSlug, signedIn)}
            className="flex h-11 w-full items-center justify-center border border-ink bg-ink px-4 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:bg-ink/90"
          >
            <span className="truncate">
              {signedIn ? 'Review' : 'Sign in to review'} {item.productName}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Asks for a review once the order is delivered. */
export function ReviewInvite({ items }: { items: ReviewableItem[] }) {
  const reviewable = reviewableOf(items);
  if (reviewable.length === 0) return null;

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

/**
 * An optional review popup on the page a customer lands on right after a
 * successful order. It opens once the celebration has played, closes with
 * "Maybe later", Esc or a tap outside, and stays closed for that order on
 * a refresh (the success link keeps ?paid=1). A signed-out shopper (guest
 * checkout) is asked to sign in first, and lands on the review form after.
 */
export function ReviewPopup({
  orderKey,
  items,
  signedIn,
}: {
  orderKey: string;
  items: ReviewableItem[];
  signedIn: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reviewable] = useState(() => reviewableOf(items));
  const storageKey = `review-popup:${orderKey}`;

  useEffect(() => {
    if (reviewable.length === 0) return;
    try {
      if (sessionStorage.getItem(storageKey)) return;
    } catch {
      // Storage blocked: still show it once for this page view.
    }
    const timer = window.setTimeout(() => {
      ref.current?.showModal();
      try {
        sessionStorage.setItem(storageKey, '1');
      } catch {}
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [reviewable.length, storageKey]);

  if (reviewable.length === 0) return null;

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="review-popup-title"
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) close();
      }}
      className="review-popup m-auto w-[calc(100%-2rem)] max-w-sm border border-border-subtle bg-white p-0 text-ink"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
            Optional
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="-mt-1 -mr-1 size-8 text-lg leading-none text-ink-muted hover:text-ink"
          >
            ×
          </button>
        </div>
        <h2
          id="review-popup-title"
          className="mt-2 font-display text-2xl leading-tight"
        >
          Loved choosing it?
        </h2>
        <p className="mt-2 text-sm text-ink-soft">
          Rate the piece now if you like, or come back once it arrives. A short
          review helps the next customer decide.
        </p>
        {signedIn ? null : (
          <p className="mt-3 text-sm text-ink-soft">
            Reviews come from signed-in customers, so please sign in first. New
            here? Create an account with the email you used for this order.
          </p>
        )}
        <ReviewLinks items={reviewable} signedIn={signedIn} />
        <button
          type="button"
          onClick={close}
          className="mt-3 h-11 w-full text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase hover:text-ink"
        >
          Maybe later
        </button>
      </div>
    </dialog>
  );
}
