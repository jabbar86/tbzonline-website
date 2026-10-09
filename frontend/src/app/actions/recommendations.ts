'use server';

import { publicFetch } from '@/lib/api';
import type { Paginated, ProductCard } from '@/lib/types';

/** Featured pieces first, then the newest, for the cart drawer. */
export async function getRecommendations(): Promise<ProductCard[]> {
  const [featured, latest] = await Promise.all([
    publicFetch<Paginated<ProductCard>>('/store/products?featured=true&limit=8')
      .then((result) => result.rows)
      .catch(() => [] as ProductCard[]),
    publicFetch<Paginated<ProductCard>>('/store/products?limit=8')
      .then((result) => result.rows)
      .catch(() => [] as ProductCard[]),
  ]);

  const seen = new Set<string>();
  return [...featured, ...latest].filter((product) => {
    if (seen.has(product.id)) return false;
    seen.add(product.id);
    return !product.trackInventory || product.stockQty > 0;
  });
}
