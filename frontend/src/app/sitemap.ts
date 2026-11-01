import type { MetadataRoute } from 'next';
import { apiBaseUrl } from '@/lib/session';
import { GUIDES } from '@/lib/guides';
import type { CategoryRow, Paginated, ProductCard } from '@/lib/types';

const SITE_URL = 'https://tbzonline.com';

/** Rebuilt at most hourly, so new products show up without a deploy. */
export const revalidate = 3600;

const STATIC_PAGES: { path: string; priority: number }[] = [
  { path: '', priority: 1 },
  { path: '/shop', priority: 0.9 },
  { path: '/about', priority: 0.5 },
  { path: '/contact', priority: 0.5 },
  { path: '/faq', priority: 0.4 },
  { path: '/guides', priority: 0.5 },
  { path: '/exchange-policy', priority: 0.3 },
  { path: '/privacy-policy', priority: 0.2 },
];

/**
 * Lists every public page for search engines: the static pages, each
 * category listing and each active product. Fetches directly rather than
 * through apiFetch, which reads cookies and would make this per-request.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    getJson<{ rows: CategoryRow[] }>('/store/categories').then(
      (result) => result?.rows ?? [],
    ),
    allProducts(),
  ]);

  return [
    ...STATIC_PAGES.map(({ path, priority }) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: 'weekly' as const,
      priority,
    })),
    ...categories.map((category) => ({
      url: `${SITE_URL}/shop?category=${encodeURIComponent(category.slug)}`,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    ...GUIDES.map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: guide.published,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...products.map((product) => ({
      url: `${SITE_URL}/product/${encodeURIComponent(product.slug)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}

async function allProducts(): Promise<ProductCard[]> {
  const rows: ProductCard[] = [];

  // The API caps a page at 100; 20 pages is far beyond the catalogue.
  for (let page = 1; page <= 20; page++) {
    const result = await getJson<Paginated<ProductCard>>(
      `/store/products?limit=100&page=${page}`,
    );
    if (!result) break;

    rows.push(...result.rows);
    if (rows.length >= result.total || result.rows.length === 0) break;
  }

  return rows;
}

/** A failed call leaves that section out rather than failing the sitemap. */
async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiBaseUrl()}${path}`, {
      next: { revalidate: 3600 },
    });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}
