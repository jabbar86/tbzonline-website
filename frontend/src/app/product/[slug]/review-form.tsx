'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import {
  submitReview,
  type ReviewEligibility,
  type ReviewState,
} from '@/app/actions/reviews';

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

  if (!signedIn) {
    return (
      <p className="mt-4 text-sm text-ink-muted">
        <Link href="/login" className="text-accent-ink underline">
          Sign in
        </Link>{' '}
        to write a review.
      </p>
    );
  }

  if (state.message) {
    return <p className="mt-4 text-sm text-ink-soft">{state.message}</p>;
  }

  // Only buyers who have taken delivery may review. The API enforces this too;
  // saying so up front just avoids a rejected form.
  if (eligibility && !eligibility.canReview) {
    return (
      <p className="mt-4 text-sm text-ink-muted">
        {eligibility.reason === 'already_reviewed'
          ? 'You have already reviewed this product.'
          : 'You can review this once an order containing it has been delivered.'}
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-4 flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-sm">
        Rating
        <select
          name="rating"
          required
          defaultValue="5"
          className="h-11 w-28 border border-border-subtle bg-white px-3 text-sm"
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} / 5
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        Comment
        <textarea
          name="body"
          rows={4}
          maxLength={2000}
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
