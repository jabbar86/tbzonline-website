'use server';

import { ApiError, publicFetch } from '@/lib/api';
import type { ProductDetail } from '@/lib/types';

/**
 * The live product behind each slug in a bag: `null` when it no longer
 * exists, missing when it could not be fetched (the line is then left alone).
 */
export async function currentCartProducts(
  slugs: string[],
): Promise<Record<string, ProductDetail | null>> {
  const unique = [...new Set(slugs)].slice(0, 30);
  const found: Record<string, ProductDetail | null> = {};

  await Promise.all(
    unique.map(async (slug) => {
      try {
        found[slug] = await publicFetch<ProductDetail>(
          `/store/products/${encodeURIComponent(slug)}`,
        );
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          found[slug] = null;
        }
      }
    }),
  );

  return found;
}
