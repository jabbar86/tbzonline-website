import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import { Reveal } from '@/components/reveal';
import { PromoBanner } from '@/components/promo-banner';
import { publicFetch } from '@/lib/api';
import { HERO_IMAGE } from '@/lib/home-lookbook';
import type { Paginated, ProductCard as ProductCardType, ShopSettings } from '@/lib/types';
import { ShopPagination } from './shop-pagination';
import { CategorySelect, ColorFilter, SizeFilter } from './shop-sidebar';
import { ActiveFilterChips, ShopMobileFilters } from './shop-mobile-filters';
import { ShopToolbar } from './shop-toolbar';
import { PriceFilter } from './shop-price-filter';
import { paramsFromRecord, priceParam, shopHref } from './shop-query';
import { Photo } from '@/components/photo';
import { TrackEvent } from '@/components/track-event';

type ShopFilters = {
  total: number;
  featured: number;
  sale: number;
  categories: { slug: string; name: string; count: number }[];
  colors: { name: string; count: number }[];
  sizes: { name: string; count: number }[];
};

const LIMITS = new Set(['9', '12', '18', '24']);

type CategoryInfo = { name: string; slug: string; description: string | null };

/** One categories call per request, shared by the page and its metadata. */
const getCategories = cache(
  (): Promise<CategoryInfo[]> =>
    publicFetch<{ rows: CategoryInfo[] }>('/store/categories')
      .then((result) => result.rows)
      .catch(() => []),
);

/**
 * Only the shop and its category pages are for search engines; a filtered,
 * sorted or paged view is a copy of them. Links are still followed.
 */
export async function generateMetadata({
  searchParams,
}: PageProps<'/shop'>): Promise<Metadata> {
  const params = paramsFromRecord(await searchParams);
  const extra = [...params.keys()].some((key) => key !== 'category');
  const slug = params.get('category');

  // Each category its own title and description, and one canonical
  // address that filtered or sorted copies point back to.
  const category = slug
    ? (await getCategories()).find((row) => row.slug === slug)
    : undefined;
  const canonical = category
    ? `/shop?category=${encodeURIComponent(category.slug)}`
    : '/shop';
  const title = category
    ? `${category.name} | TBZ Online`
    : 'Shop Pakistani Suits & Ethnic Wear | TBZ Online';
  const description = category
    ? `${category.description ? `${category.description} ` : ''}Shop ${category.name} at TBZ Online. Free shipping on all orders.`
    : 'Shop Pakistani suits, kaftans, co-ord sets and festive ethnic wear at TBZ Online. Free shipping on all orders.';

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
    ...(extra ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ShopPage({
  searchParams,
}: PageProps<'/shop'>) {
  const params = await searchParams;
  const current = paramsFromRecord(params);
  const limit = LIMITS.has(current.get('limit') ?? '')
    ? current.get('limit')!
    : '9';
  const cols = ['1', '2', '3', '4'].includes(current.get('cols') ?? '')
    ? current.get('cols')!
    : '3';
  const page = Math.max(1, Number(current.get('page') ?? '1') || 1);

  const query = new URLSearchParams();
  for (const key of ['category', 'search', 'color', 'size', 'sort', 'featured', 'sale']) {
    const value = current.get(key);
    if (value) query.set(key, value);
  }
  for (const key of ['minPrice', 'maxPrice'] as const) {
    const value = priceParam(current, key);
    if (value) query.set(key, value);
  }
  query.set('limit', limit);
  query.set('page', String(page));

  const filterQuery = new URLSearchParams();
  for (const key of ['category', 'search', 'color', 'size', 'featured', 'sale']) {
    const value = current.get(key);
    if (value) filterQuery.set(key, value);
  }
  for (const key of ['minPrice', 'maxPrice'] as const) {
    const value = priceParam(current, key);
    if (value) filterQuery.set(key, value);
  }

  const [products, filters, settings] = await Promise.all([
    publicFetch<Paginated<ProductCardType>>(
      `/store/products?${query.toString()}`,
    ).catch(() => emptyPage<ProductCardType>(page, Number(limit))),
    publicFetch<ShopFilters>(
      `/store/filters${filterQuery.toString() ? `?${filterQuery}` : ''}`,
    ).catch(() => emptyFilters()),
    publicFetch<ShopSettings>('/store/settings').catch(() => null),
  ]);

  const shopBanner =
    settings?.banner?.showOnShop === false ? null : settings?.banner;
  const totalPages = Math.max(1, Math.ceil(products.total / products.limit));
  const gridClass =
    cols === '1'
      ? 'grid-cols-1'
      : cols === '2'
        ? 'grid-cols-2'
        : cols === '4'
          ? 'grid-cols-2 lg:grid-cols-4'
          : 'grid-cols-2 lg:grid-cols-3';

  const categoryName = filters.categories.find(
    (category) => category.slug === current.get('category'),
  )?.name;
  // A category page leads with its own name and description: the heading
  // and words search engines read for it, rather than a bare "Shop".
  const categoryIntro = current.get('category')
    ? (await getCategories()).find((row) => row.slug === current.get('category'))
        ?.description
    : null;

  return (
    <main>
      {shopBanner ? <PromoBanner banner={shopBanner} /> : null}

      <section className="relative flex min-h-[220px] items-center justify-center overflow-hidden sm:min-h-[280px]">
        <Photo
          src={settings?.heroImage || HERO_IMAGE}
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover"
          style={{ objectPosition: settings?.heroFocus ?? undefined }}
        />
        <div className="absolute inset-0 bg-ink/45" />
        <div className="relative px-4 py-12 text-center text-white">
          <h1 className="font-display text-4xl sm:text-6xl">
            {categoryName ?? 'Shop'}
          </h1>
          {categoryIntro ? (
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              {categoryIntro}
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap justify-center gap-8 text-xs tracking-[0.16em] uppercase">
            <HeroStat
              href="/shop"
              label="All"
              count={filters.total}
              active={!current.get('featured') && !current.get('sale') && !current.get('category')}
            />
            <HeroStat
              href={shopHref(current, { featured: 'true', sale: null, category: null })}
              label="Featured"
              count={filters.featured}
              active={current.get('featured') === 'true'}
            />
            <HeroStat
              href={shopHref(current, { sale: 'true', featured: null, category: null })}
              label="Sale"
              count={filters.sale}
              active={current.get('sale') === 'true'}
            />
          </div>
        </div>
      </section>

      {/* Bottom room on phones so the fixed filter bar never covers the
          last row or the page links. */}
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-5 sm:pt-12 lg:pb-12">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Phones and tablets get the bottom bar instead, so the products
              are not pushed below a screen of filters. */}
          <aside className="hidden flex-col gap-8 lg:flex">
            <CategorySelect categories={filters.categories} />

            <div>
              <p className="mb-4 text-xs font-semibold tracking-[0.14em] uppercase">
                Filter by price
              </p>
              <PriceFilter />
            </div>
            <ColorFilter colors={filters.colors} />
            <SizeFilter sizes={filters.sizes} />
          </aside>

          <section className="min-w-0">
            <ShopToolbar page={page} totalPages={totalPages} />
            <ActiveFilterChips categories={filters.categories} />

            {categoryName || current.get('search') ? (
              <p className="mt-4 hidden text-sm text-ink-muted lg:block">
                {current.get('search')
                  ? `Results for “${current.get('search')}”`
                  : categoryName}
              </p>
            ) : null}

            {current.get('search') ? (
              <TrackEvent
                event="search"
                params={{ search_term: current.get('search') }}
              />
            ) : null}
            {products.rows.length > 0 ? (
              <TrackEvent
                event="view_item_list"
                params={{
                  item_list_name: categoryName || 'Shop',
                  items: products.rows.map((product, index) => ({
                    item_id: product.id,
                    item_name: product.name,
                    item_category: product.category?.name,
                    price: Number(product.sellingPrice),
                    index,
                    quantity: 1,
                  })),
                }}
              />
            ) : null}

            {products.rows.length === 0 ? (
              <p className="mt-16 text-center text-sm text-ink-muted">
                No products match this filter yet.
              </p>
            ) : (
              <>
                {/* Product names are h3s; this keeps the outline h1 > h2 > h3
                    for screen readers without changing the look. */}
                <h2 className="sr-only">Products</h2>
                <div className={`mt-6 grid gap-6 ${gridClass}`}>
                  {products.rows.map((product, index) => (
                    <Reveal
                      key={product.id}
                      // Only the first row is staggered; past that the delay
                      // would outlast the scroll and read as lag.
                      delay={Math.min(index, 3) * 70}
                    >
                      <ProductCard
                        product={product}
                        badge={
                          Number(product.compareAtPrice) > Number(product.sellingPrice)
                            ? 'Sale'
                            : undefined
                        }
                      />
                    </Reveal>
                  ))}
                </div>
              </>
            )}

            <ShopPagination
              page={page}
              totalPages={totalPages}
              total={products.total}
              limit={products.limit}
              current={current}
            />
          </section>
        </div>
      </div>

      <ShopMobileFilters
        categories={filters.categories}
        colors={filters.colors}
        sizes={filters.sizes}
        total={products.total}
      />
    </main>
  );
}

function HeroStat({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) {
  return (
    <Link href={href} className={active ? 'text-white' : 'text-white/75 hover:text-white'}>
      <p className="font-semibold">{label}</p>
      <p className="mt-1 normal-case tracking-normal text-white/80">
        {count} {count === 1 ? 'Product' : 'Products'}
      </p>
    </Link>
  );
}

function emptyPage<T>(page: number, limit: number): Paginated<T> {
  return { rows: [], total: 0, page, limit };
}

function emptyFilters(): ShopFilters {
  return { total: 0, featured: 0, sale: 0, categories: [], colors: [], sizes: [] };
}
