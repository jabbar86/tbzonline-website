import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroSlideshow } from '@/components/hero-slideshow';
import { ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { CategoryCircles } from '@/components/category-circles';
import { ProductCard } from '@/components/product-card';
import { Reveal } from '@/components/reveal';
import { ReviewHighlights } from '@/components/review-highlights';
import { PromoBanner } from '@/components/promo-banner';
import { publicFetch } from '@/lib/api';
import {
  HERO_IMAGE,
  LOOKBOOK_ARRIVALS,
  LOOKBOOK_BESTSELLERS,
  withLookbook,
} from '@/lib/home-lookbook';
import type {
  CategoryRow,
  Paginated,
  ProductCard as ProductCardType,
  ReviewHighlight,
  ReviewSummary,
  ShopSettings,
} from '@/lib/types';

/** The homepage is the one canonical copy of /. */
export const metadata: Metadata = { alternates: { canonical: '/' } };

function trustPoints(settings: ShopSettings | null) {
  // Follows the shipping setting: a zero flat rate means every order ships
  // free (cash on delivery adds its own ₹150-per-piece charge, which is not
  // shipping).
  const shippingText =
    settings?.shippingFee === 0
      ? 'On all orders'
      : `On orders above ₹${settings?.freeShippingAbove ?? 1999}`;

  return [
    { title: 'Free Shipping', text: shippingText, icon: Truck },
    { title: 'Premium Quality', text: 'Finest fabrics & stitching', icon: Sparkles },
    { title: 'Secure Payments', text: '100% secure transactions', icon: ShieldCheck },
  ];
}

export default async function HomePage() {
  const [arrivals, bestSelling, categories, settings, highlights] =
    await Promise.all([
    publicFetch<Paginated<ProductCardType>>('/store/products?limit=4').catch(
      () => emptyPage<ProductCardType>(),
    ),
    publicFetch<Paginated<ProductCardType>>(
      '/store/products?sort=best_selling&inStock=true&limit=8',
    ).catch(() => emptyPage<ProductCardType>()),
    publicFetch<{ rows: CategoryRow[] }>('/store/categories').catch(() => ({
      rows: [],
    })),
    publicFetch<ShopSettings>('/store/settings').catch(() => null),
    publicFetch<{ rows: ReviewHighlight[]; summary?: ReviewSummary }>(
      '/store/reviews/highlights',
    ).catch(() => ({ rows: [] as ReviewHighlight[], summary: undefined })),
    ]);

  const newArrivals = withLookbook(arrivals.rows, LOOKBOOK_ARRIVALS);
  const bestsellers = withLookbook(
    bestSelling.rows.length ? bestSelling.rows : arrivals.rows,
    LOOKBOOK_BESTSELLERS,
  );

  return (
    <main>
      {settings?.banner ? <PromoBanner banner={settings.banner} /> : null}
      {/* Phones and tablets: the photo fills the screen with the words over
          it (both sit in the same grid cell). Computers: side by side. */}
      <section className="grid bg-surface-warm lg:grid-cols-2">
        <div className="pointer-events-none z-10 col-start-1 row-start-1 flex flex-col justify-end gap-4 bg-gradient-to-t from-ink/80 via-ink/20 via-35% to-transparent to-60% px-4 pt-12 pb-14 text-white sm:gap-6 sm:px-12 lg:pointer-events-auto lg:min-h-[600px] lg:justify-center lg:bg-none lg:py-16 lg:text-ink">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase lg:text-accent-ink">
            Elegance in every thread
          </p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl xl:text-6xl">
            Timeless style,
            <br />
            made for you
          </h1>
          <p className="hidden max-w-md text-sm leading-relaxed text-white/90 sm:block lg:text-base lg:text-ink-muted">
            Discover our exclusive range of Pakistani & ethnic wear crafted with
            premium fabrics.
          </p>
          <Link
            href="/shop"
            className="inline-flex pointer-events-auto h-12 w-fit items-center bg-white px-8 text-xs font-semibold tracking-[0.18em] text-ink uppercase lg:bg-ink lg:text-white"
          >
            Shop now
          </Link>
        </div>
        <div className="relative col-start-1 row-start-1 min-h-[74svh] lg:col-start-2 lg:min-h-[600px]">
          <HeroSlideshow
            slides={
              settings?.heroSlides?.length
                ? settings.heroSlides
                : [{ url: HERO_IMAGE, position: '50% 50%' }]
            }
            alt="TBZ festive ethnic wear"
          />
        </div>
      </section>

      <section className="border-b border-border-subtle bg-canvas">
        <div className="mx-auto grid max-w-6xl grid-cols-3 gap-3 px-4 py-5 sm:gap-8 sm:px-5 sm:py-6">
          {trustPoints(settings).map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:justify-center sm:gap-3 sm:text-left"
            >
              <item.icon className="size-5 shrink-0 text-accent-ink" />
              <div>
                <p className="text-[10px] font-semibold tracking-[0.08em] uppercase sm:text-xs sm:tracking-[0.14em]">
                  {item.title}
                </p>
                <p className="text-[11px] text-ink-muted sm:text-sm">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CategoryCircles categories={categories.rows} />

      <ProductRow
        title="New Arrivals"
        subtitle="Fresh styles just for you"
        href="/shop"
        products={newArrivals}
        badge="New"
      />
      <ProductRow
        title="Best Sellers"
        subtitle="Hit designs our customers love"
        href="/shop?sort=best_selling"
        products={bestsellers}
      />

      <ReviewHighlights
        reviews={highlights.rows}
        summary={highlights.summary}
      />
    </main>
  );
}

function ProductRow({
  title,
  subtitle,
  href,
  products,
  badge,
}: {
  title: string;
  subtitle: string;
  href: string;
  products: ProductCardType[];
  badge?: string;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
      <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
        </div>
        <Link
          href={href}
          className="shrink-0 text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
        >
          View all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {products.map((product, index) => (
          <Reveal key={product.id} delay={index * 70}>
            <ProductCard product={product} badge={badge} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function emptyPage<T>(): Paginated<T> {
  return { rows: [], total: 0, page: 1, limit: 4 };
}
