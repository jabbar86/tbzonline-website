'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { ApiError, apiFetch } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/session';

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export type ReviewState = { error?: string; message?: string };

export type ReviewEligibility =
  | { canReview: true; reason: 'ok' }
  | { canReview: false; reason: 'already_reviewed' };

/**
 * Asks the API whether this customer may review the product, so the page can
 * say why not instead of failing on submit. Never redirects: this runs on a
 * public product page where a stale cookie must not bounce the visitor.
 */
export async function fetchReviewEligibility(
  slug: string,
): Promise<ReviewEligibility | null> {
  try {
    return await apiFetch<ReviewEligibility>(
      `/store/products/${encodeURIComponent(slug)}/review-eligibility`,
      { method: 'GET' },
      { authRedirect: false },
    );
  } catch {
    return null;
  }
}

export async function submitReview(
  slug: string,
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const rating = Number(formData.get('rating'));
  const body = String(formData.get('body') ?? '').trim();
  const photos = formData
    .getAll('photos')
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Choose a rating from 1 to 5.' };
  }
  if (photos.length > MAX_PHOTOS) {
    return { error: `Add up to ${MAX_PHOTOS} photos.` };
  }
  if (photos.some((photo) => !photo.type.startsWith('image/'))) {
    return { error: 'Photos must be images.' };
  }
  if (photos.some((photo) => photo.size > MAX_PHOTO_BYTES)) {
    return { error: 'Each photo must be 5MB or smaller.' };
  }

  // Plain JSON without photos; multipart with them.
  let payload: BodyInit = JSON.stringify({ rating, body: body || undefined });
  if (photos.length > 0) {
    const multipart = new FormData();
    multipart.set('rating', String(rating));
    if (body) multipart.set('body', body);
    for (const photo of photos) multipart.append('photos', photo, photo.name);
    payload = multipart;
  }

  try {
    await apiFetch(`/store/products/${encodeURIComponent(slug)}/reviews`, {
      method: 'POST',
      body: payload,
    });
    revalidatePath(`/product/${slug}`);
    return { message: 'Thanks — your review is waiting for approval.' };
  } catch (error) {
    return {
      error:
        error instanceof ApiError
          ? error.message
          : 'Could not submit the review.',
    };
  }
}

/**
 * Whether a customer is signed in. The session cookie is httpOnly, so the
 * pending-review popup asks here instead of reading it in the browser.
 */
export async function isSignedIn(): Promise<boolean> {
  return Boolean((await cookies()).get(SESSION_COOKIE)?.value);
}
