'use server';

import { publicFetch } from '@/lib/api';
import type { Paginated, ProductCard } from '@/lib/types';

/** What sells best in successful orders, for the cart drawer. */
export async function getRecommendations(): Promise<ProductCard[]> {
  // The API puts featured, then newest, pieces after the ones with sales.
  return publicFetch<Paginated<ProductCard>>(
    '/store/products?sort=best_selling&inStock=true&limit=12',
  )
    .then((result) => result.rows)
    .catch(() => []);
}
