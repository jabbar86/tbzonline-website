import Link from 'next/link';
import { RefreshCcw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { CategoryCircles } from '@/components/category-circles';
import { ProductCard } from '@/components/product-card';
import { Reveal } from '@/components/reveal';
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
  ShopSettings,
} from '@/lib/types';

const TRUST = [
  { title: 'Free Shipping', text: 'On orders above ₹1999', icon: Truck },
  { title: 'Premium Quality', text: 'Finest fabrics & stitching', icon: Sparkles },
  { title: 'Easy Returns', text: 'Hassle free returns', icon: RefreshCcw },
  { title: 'Secure Payments', text: '100% secure transactions', icon: ShieldCheck },
];

export default async function HomePage() {
  const [arrivals, featured, categories, settings] = await Promise.all([
    publicFetch<Paginated<ProductCardType>>('/store/products?limit=4').catch(
      () => emptyPage<ProductCardType>(),
    ),
    publicFetch<Paginated<ProductCardType>>(
      '/store/products?featured=true&limit=4',
    ).catch(() => emptyPage<ProductCardType>()),
    publicFetch<{ rows: CategoryRow[] }>('/store/categories').catch(() => ({
      rows: [],
    })),
    publicFetch<ShopSettings>('/store/settings').catch(() => null),
  ]);

  const newArrivals = withLookbook(arrivals.rows, LOOKBOOK_ARRIVALS);
  const bestsellers = withLookbook(
    featured.rows.length ? featured.rows : arrivals.rows,
    LOOKBOOK_BESTSELLERS,
  );

  return (
    <main>
      {settings?.banner ? <PromoBanner banner={settings.banner} /> : null}
      <section className="grid bg-surface-warm lg:grid-cols-2">
        <div className="flex flex-col justify-center gap-5 px-4 py-12 sm:gap-6 sm:px-12 sm:py-16 lg:min-h-[550px]">
          <p className="text-xs font-semibold tracking-[0.22em] text-accent-ink uppercase">
            Elegance in every thread
          </p>
          <h1 className="font-display text-3xl leading-tight text-ink sm:text-5xl">
            Timeless style,
            <br />
            made for you
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Discover our exclusive range of Pakistani & ethnic wear crafted with
            premium fabrics.
          </p>
          <Link
            href="/shop"
            className="inline-flex h-12 w-fit items-center bg-ink px-8 text-xs font-semibold tracking-[0.18em] text-white uppercase"
          >
            Shop now
          </Link>
        </div>
        <div className="relative min-h-[240px] sm:min-h-[320px] lg:min-h-[550px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE}
            alt="TBZ festive ethnic wear"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      </section>

      <CategoryCircles categories={categories.rows} />

      <section className="border-y border-border-subtle bg-canvas">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 sm:gap-8 sm:px-5 sm:py-10 lg:grid-cols-4">
          {TRUST.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <item.icon className="mt-0.5 size-5 text-accent-ink" />
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase">
                  {item.title}
                </p>
                <p className="text-sm text-ink-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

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
        href="/shop?featured=true"
        products={bestsellers}
      />

      <section className="bg-surface-warm px-4 py-12 sm:px-5 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-2xl sm:text-3xl">Loved by our customers</h2>
          <p className="mt-6 text-base leading-relaxed text-ink-soft">
            “The fabric and finish are exceptional. I ordered an Anarkali for
            Eid and it arrived exactly as shown — elegant, comfortable, and
            ready to wear.”
          </p>
          <p className="mt-4 text-xs tracking-[0.16em] text-accent-ink uppercase">
            Ayesha · Mumbai
          </p>
        </div>
      </section>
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
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16">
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
