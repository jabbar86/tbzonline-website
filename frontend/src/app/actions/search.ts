'use server';

import { publicFetch } from '@/lib/api';
import type { Paginated, ProductCard } from '@/lib/types';

export async function searchProducts(query: string): Promise<ProductCard[]> {
  const term = query.trim();
  if (term.length < 1) return [];

  try {
    const result = await publicFetch<Paginated<ProductCard>>(
      `/store/products?search=${encodeURIComponent(term)}&limit=6`,
    );
    return result.rows;
  } catch {
    return [];
  }
}
