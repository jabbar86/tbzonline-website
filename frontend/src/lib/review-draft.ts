import { useMemo, useSyncExternalStore } from 'react';

/**
 * A review a guest wrote in the post-order popup before signing in. Kept in
 * this browser only, and handed to the product's review form after sign-in
 * so nothing they typed is lost.
 */
export type ReviewDraft = { slug: string; rating: number; body: string };

const KEY = 'tbz_review_draft';

export function saveReviewDraft(draft: ReviewDraft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(draft));
  } catch {}
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const noSubscribe = () => () => {};

/** The saved draft for this product; null on the server and when none. */
export function useReviewDraft(slug: string): ReviewDraft | null {
  const raw = useSyncExternalStore(noSubscribe, readRaw, () => null);
  return useMemo(() => parseDraft(raw, slug), [raw, slug]);
}

function parseDraft(raw: string | null, slug: string): ReviewDraft | null {
  try {
    const draft = JSON.parse(raw ?? 'null');
    if (
      draft &&
      draft.slug === slug &&
      Number.isInteger(draft.rating) &&
      draft.rating >= 1 &&
      draft.rating <= 5
    ) {
      return { slug, rating: draft.rating, body: `${draft.body ?? ''}` };
    }
  } catch {}
  return null;
}

export function clearReviewDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
