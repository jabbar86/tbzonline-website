import type { ReviewableItem } from '@/components/review-invite';

/**
 * A review a guest was invited to write after ordering. Kept in this browser
 * only, and offered again in a popup the next time they are signed in: with
 * their rating and comment when they wrote one, empty when they skipped it.
 */
export type ReviewDraft = { slug: string; rating: number; body: string };
export type PendingReview = {
  items: ReviewableItem[];
  draft: ReviewDraft | null;
  putOff: number;
};

const KEY = 'tbz_review_pending';
/** Asked again after "Maybe later" once; after that, left alone. */
const MAX_PUT_OFF = 2;

function write(value: PendingReview) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {}
}

export function savePendingReview(
  items: ReviewableItem[],
  draft: ReviewDraft | null = null,
) {
  const keep = draft ?? readPendingReview()?.draft ?? null;
  write({ items, draft: keep, putOff: 0 });
}

export function readPendingReview(): PendingReview | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!value || !Array.isArray(value.items) || value.items.length === 0) {
      return null;
    }
    const d = value.draft;
    const draft =
      d &&
      typeof d.slug === 'string' &&
      Number.isInteger(d.rating) &&
      d.rating >= 1 &&
      d.rating <= 5
        ? { slug: d.slug, rating: d.rating, body: `${d.body ?? ''}` }
        : null;
    return {
      items: value.items,
      draft,
      putOff: Number(value.putOff) || 0,
    };
  } catch {
    return null;
  }
}

export function putOffPendingReview() {
  const pending = readPendingReview();
  if (!pending) return;
  if (pending.putOff + 1 >= MAX_PUT_OFF) clearPendingReview();
  else write({ ...pending, putOff: pending.putOff + 1 });
}

export function clearPendingReview() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
