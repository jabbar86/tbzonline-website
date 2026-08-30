'use server';

import { revalidatePath } from 'next/cache';
import { ApiError, apiFetch } from '@/lib/api';

export type ReviewState = { error?: string; message?: string };

export async function submitReview(
  slug: string,
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const rating = Number(formData.get('rating'));
  const body = String(formData.get('body') ?? '').trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Choose a rating from 1 to 5.' };
  }

  try {
    await apiFetch(`/store/products/${slug}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ rating, body: body || undefined }),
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
