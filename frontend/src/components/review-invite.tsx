'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useActionState, useEffect, useRef, useState } from 'react';
import { StarRatingInput } from '@/components/star-rating-input';
import {
  ReviewPhotoPicker,
  withPhotos,
  type ReviewPhoto,
} from '@/components/review-photo-picker';
import {
  isSignedIn,
  submitReview,
  type ReviewState,
} from '@/app/actions/reviews';
import {
  clearPendingReview,
  putOffPendingReview,
  readPendingReview,
  savePendingReview,
  type PendingReview,
  type ReviewDraft,
} from '@/lib/review-draft';

export type ReviewableItem = {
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
 * successful order: a star rating and a comment, right there. It opens once
 * the celebration has played, closes with "Maybe later", Esc or a tap
 * outside, and stays closed for that order on a refresh (the success link
 * keeps ?paid=1). A signed-out shopper (guest checkout) can fill it in too:
 * the order's products are remembered in this browser, and the next time
 * they are signed in `PendingReviewPrompt` asks them to finish, with
 * whatever they wrote filled in.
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
      if (!signedIn) savePendingReview(reviewable);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [reviewable, signedIn, storageKey]);

  if (reviewable.length === 0) return null;

  return (
    <ReviewDialog dialogRef={ref} items={reviewable} signedIn={signedIn} />
  );
}

/**
 * Asks a signed-in customer to finish a review they were invited to while
 * checking out as a guest: with their rating and comment if they wrote one,
 * empty if they skipped it. Shown once per visit; submitting clears it, and
 * after being put off twice it is not asked again.
 */
export function PendingReviewPrompt() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [pending, setPending] = useState<PendingReview | null>(null);

  useEffect(() => {
    if (pathname.startsWith('/login') || pathname.startsWith('/register')) {
      return;
    }
    if (window.location.search.includes('paid=1')) return;
    const saved = readPendingReview();
    if (!saved) return;
    try {
      if (sessionStorage.getItem('review-pending-shown')) return;
    } catch {}

    let cancelled = false;
    isSignedIn().then((signedIn) => {
      if (cancelled || !signedIn) return;
      try {
        sessionStorage.setItem('review-pending-shown', '1');
      } catch {}
      setPending(saved);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => ref.current?.showModal(), 800);
    return () => window.clearTimeout(timer);
  }, [pending]);

  if (!pending) return null;

  return (
    <ReviewDialog
      dialogRef={ref}
      items={pending.items}
      signedIn
      finishing
      draft={pending.draft}
      onAllDone={clearPendingReview}
      onPutOff={putOffPendingReview}
    />
  );
}

function ReviewDialog({
  dialogRef: ref,
  items: reviewable,
  signedIn,
  finishing = false,
  draft = null,
  onAllDone,
  onPutOff,
}: {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  items: ReviewableItem[];
  signedIn: boolean;
  finishing?: boolean;
  draft?: ReviewDraft | null;
  onAllDone?: () => void;
  onPutOff?: () => void;
}) {
  const [current, setCurrent] = useState(() =>
    Math.max(
      0,
      reviewable.findIndex((r) => r.productSlug === draft?.slug),
    ),
  );
  const [done, setDone] = useState<string[]>([]);

  const item = reviewable[current];
  const allDone = done.length === reviewable.length;
  const close = () => ref.current?.close();

  const onReviewed = (slug: string) => {
    const next = [...done, slug];
    setDone(next);
    if (next.length === reviewable.length) onAllDone?.();
    const left = reviewable.findIndex((r) => !next.includes(r.productSlug!));
    if (left !== -1) setCurrent(left);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="review-popup-title"
      onClose={() => {
        if (!allDone) onPutOff?.();
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) close();
      }}
      className="review-popup m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto border border-border-subtle bg-white p-0 text-ink"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
            {allDone
              ? 'Review sent'
              : finishing
                ? 'One last step'
                : 'Takes 10 seconds'}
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
          {allDone
            ? 'Thank you! 💛'
            : finishing
              ? draft
                ? 'Submit your review'
                : 'Review your order'
              : 'How do you feel about your pick?'}
        </h2>

        {allDone ? (
          <>
            <p className="mt-2 text-sm text-ink-soft">
              Your review is waiting for approval and will appear on the product
              page soon.
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-5 h-11 w-full bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Close
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-ink-soft">
              {finishing
                ? draft
                  ? 'You are signed in now. Your rating and comment are filled in; check them and submit.'
                  : 'You are signed in now. Tap the stars to rate your recent order.'
                : 'Tap the stars. Your words help the next customer choose with confidence.'}
            </p>
            {reviewable.length > 1 ? (
              <div className="mt-4 flex flex-wrap gap-2" role="tablist">
                {reviewable.map((r, index) => (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={index === current}
                    disabled={done.includes(r.productSlug!)}
                    onClick={() => setCurrent(index)}
                    className={`max-w-full truncate border px-3 py-1.5 text-xs ${
                      index === current
                        ? 'border-ink text-ink'
                        : 'border-border-subtle text-ink-muted'
                    } disabled:line-through disabled:opacity-50`}
                  >
                    {r.productName}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm font-semibold">{item.productName}</p>
            )}
            <PopupReviewForm
              key={item.productSlug}
              slug={item.productSlug!}
              signedIn={signedIn}
              items={reviewable}
              draft={draft?.slug === item.productSlug ? draft : null}
              onReviewed={onReviewed}
            />
          </>
        )}
        {allDone ? null : (
          <button
            type="button"
            onClick={close}
            className="mt-2 h-11 w-full text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase hover:text-ink"
          >
            Maybe later
          </button>
        )}
      </div>
    </dialog>
  );
}

const initialReview: ReviewState = {};

/** One-tap comments, so a review needs no typing. */
const CHIPS = [
  'Beautiful design',
  'Lovely colour',
  'Great value',
  'Easy to order',
  'Can’t wait to wear it',
];

function PopupReviewForm({
  slug,
  signedIn,
  items,
  draft,
  onReviewed,
}: {
  slug: string;
  signedIn: boolean;
  items: ReviewableItem[];
  draft: ReviewDraft | null;
  onReviewed: (slug: string) => void;
}) {
  const router = useRouter();
  const [comment, setComment] = useState(draft?.body ?? '');
  const [photos, setPhotos] = useState<ReviewPhoto[]>([]);
  const addChip = (chip: string) =>
    setComment((text) =>
      text.includes(chip)
        ? text
        : text
          ? `${text.replace(/[.\s]*$/, '')}. ${chip}`
          : chip,
    );
  const [state, formAction, pending] = useActionState(
    submitReview.bind(null, slug),
    initialReview,
  );

  useEffect(() => {
    if (state.message) onReviewed(slug);
    // Runs once per successful submit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.message]);

  // A guest has no account to post under yet: keep what they wrote, sign
  // them in, and the product's review form picks it up.
  const signInToSubmit = (formData: FormData) => {
    savePendingReview(items, {
      slug,
      rating: Number(formData.get('rating')),
      body: String(formData.get('body') ?? '').trim(),
    });
    router.push(`/login?next=${encodeURIComponent(`/product/${slug}`)}`);
  };

  return (
    <form
      action={
        signedIn
          ? (formData) => formAction(withPhotos(formData, photos))
          : signInToSubmit
      }
      className="mt-4 flex flex-col gap-3"
    >
      <StarRatingInput large defaultValue={draft?.rating ?? 0} />
      <div className="flex flex-wrap gap-2" aria-label="Quick comments">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => addChip(chip)}
            aria-pressed={comment.includes(chip)}
            className="rounded-full border border-border-subtle px-3 py-1.5 text-xs text-ink-soft hover:border-ink aria-pressed:border-accent-ink aria-pressed:bg-canvas aria-pressed:text-ink"
          >
            {chip}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1.5 text-sm">
        Comment <span className="sr-only">(optional)</span>
        <textarea
          name="body"
          rows={3}
          maxLength={2000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Tap a chip above or write your own (optional)"
          className="border border-border-subtle bg-white px-3 py-2 text-sm"
        />
      </label>
      {/* A guest's draft is kept in this browser, which cannot hold photos;
          they can add them on the product page once signed in. */}
      {signedIn ? (
        <ReviewPhotoPicker photos={photos} onChange={setPhotos} />
      ) : null}
      {state.error ? (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      ) : null}
      {signedIn ? null : (
        <p className="text-xs text-ink-muted">
          Reviews come from signed-in customers, so we will ask you to sign in
          (or create an account with your order email) and keep what you wrote.
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase disabled:opacity-60"
      >
        {pending
          ? 'Sending…'
          : signedIn
            ? 'Submit review'
            : 'Sign in to submit'}
      </button>
    </form>
  );
}
