'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toggleWishlist } from '@/app/actions/account';
import { track } from '@/lib/analytics';

export function WishlistButton({
  productId,
  slug,
  signedIn,
  initiallyWishlisted,
}: {
  productId: string;
  slug: string;
  signedIn: boolean;
  initiallyWishlisted: boolean;
}) {
  const [wishlisted, setWishlisted] = useState(initiallyWishlisted);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  if (!signedIn) {
    // Sending them back here afterwards, so saving a piece does not cost them
    // their place.
    return (
      <Link rel="nofollow"
        href={`/login?next=${encodeURIComponent(`/product/${slug}`)}`}
        className="inline-flex h-12 items-center justify-center gap-2 border border-border-subtle px-5 text-xs font-semibold tracking-[0.16em] uppercase hover:border-ink"
      >
        <Heart className="size-4" aria-hidden />
        Save for later
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        disabled={pending}
        aria-pressed={wishlisted}
        onClick={() => {
          const next = !wishlisted;
          // Optimistic: the heart is the feedback, so it should not wait on
          // a round trip. Reconciled from the server's answer below.
          setWishlisted(next);
          setError(undefined);

          startTransition(async () => {
            const result = await toggleWishlist(productId, wishlisted);
            setWishlisted(result.wishlisted);
            if (result.wishlisted && !wishlisted) {
              track('add_to_wishlist', {
                items: [{ item_id: productId, item_name: slug }],
              });
            }
            if (result.error) setError(result.error);
          });
        }}
        className={`inline-flex h-12 items-center justify-center gap-2 border px-5 text-xs font-semibold tracking-[0.16em] uppercase transition-colors disabled:opacity-60 ${
          wishlisted
            ? 'border-accent-ink text-accent-ink'
            : 'border-border-subtle hover:border-ink'
        }`}
      >
        <Heart
          className={`size-4 ${wishlisted ? 'fill-accent-ink' : ''}`}
          aria-hidden
        />
        {wishlisted ? 'Saved' : 'Save for later'}
      </button>
      {error ? (
        <p className="text-xs text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
