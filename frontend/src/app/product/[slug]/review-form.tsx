'use client';

import Link from 'next/link';
import { useActionState, useEffect } from 'react';
import { StarRatingInput } from '@/components/star-rating-input';
import {
  submitReview,
  type ReviewEligibility,
  type ReviewState,
} from '@/app/actions/reviews';
import { clearReviewDraft, useReviewDraft } from '@/lib/review-draft';

const initial: ReviewState = {};

export function ReviewForm({
  slug,
  signedIn,
  eligibility,
}: {
  slug: string;
  signedIn: boolean;
  eligibility: ReviewEligibility | null;
}) {
  const action = submitReview.bind(null, slug);
  const [state, formAction, pending] = useActionState(action, initial);
  // What a guest wrote in the post-order popup before signing in.
  const saved = useReviewDraft(slug);
  const draft = signedIn ? saved : null;
  useEffect(() => {
    if (state.message) clearReviewDraft();
  }, [state.message]);

  if (!signedIn) {
    return (
      <p className="mt-4 text-sm text-ink-muted">
        <Link
          rel="nofollow"
          href="/login"
          className="text-accent-ink underline"
        >
          Sign in
        </Link>{' '}
        to write a review.
      </p>
    );
  }

  if (state.message) {
    return <p className="mt-4 text-sm text-ink-soft">{state.message}</p>;
  }

  // Any signed-in customer may review; only a second review is refused.
  if (eligibility && !eligibility.canReview) {
    return (
      <p className="mt-4 text-sm text-ink-muted">
        You have already reviewed this product.
      </p>
    );
  }

  return (
    <form
      key={draft ? 'draft' : 'empty'}
      action={formAction}
      className="mt-4 flex flex-col gap-3"
    >
      {draft ? (
        <p className="text-sm text-ink-soft">
          Your review from your order is filled in. Submit it to send it.
        </p>
      ) : null}
      <StarRatingInput defaultValue={draft?.rating ?? 0} />
      <label className="flex flex-col gap-1.5 text-sm">
        Comment
        <textarea
          name="body"
          rows={4}
          maxLength={2000}
          defaultValue={draft?.body ?? ''}
          className="border border-border-subtle bg-white px-3 py-2 text-sm"
        />
      </label>
      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="h-11 w-fit bg-ink px-6 text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
      >
        {pending ? 'Sending…' : 'Submit review'}
      </button>
    </form>
  );
}
