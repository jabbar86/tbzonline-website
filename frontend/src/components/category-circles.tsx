import Link from 'next/link';
import type { CategoryRow } from '@/lib/types';

const FALLBACK: Pick<CategoryRow, 'name' | 'slug'>[] = [
  { name: 'New Drop', slug: 'new-drop' },
  { name: 'Ready to Wear Daily Wear', slug: 'ready-to-wear-daily-wear' },
  { name: 'Ready to Wear Party Suits', slug: 'ready-to-wear-party-suits' },
  { name: 'Ready Festive Eid Wear', slug: 'ready-festive-eid-wear' },
  { name: 'Cotton Unstitched / Stitched Collection', slug: 'cotton-unstitched-stitched-collection' },
  { name: 'TBZ Best Seller (Hit Designs)', slug: 'tbz-best-seller-hit-designs' },
];

export function CategoryCircles({
  categories,
}: {
  categories: CategoryRow[];
}) {
  const rows = categories.length ? categories : FALLBACK;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16">
      {/* Same heading as the product rows below (New Arrivals, Best Sellers). */}
      <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl">Shop by Category</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Styles for every occasion
          </p>
        </div>
        <Link
          href="/shop"
          className="shrink-0 text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
        >
          View all
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-6">
        {rows.map((category) => (
          <CategoryLink
            key={category.slug}
            href={`/shop?category=${category.slug}`}
            label={category.name}
            slug={category.slug}
          />
        ))}
      </div>
    </section>
  );
}

function CategoryLink({
  href,
  label,
  slug,
}: {
  href: string;
  label: string;
  slug: string;
}) {
  return (
    <Link href={href} className="flex flex-col items-center gap-3 text-center">
      <span className="flex size-[4.75rem] items-center justify-center rounded-full border border-[#C4956B] bg-[#FAF7F3] p-[3px] sm:size-[5.75rem] lg:size-[110px]">
        <span className="flex size-full items-center justify-center rounded-full border border-[#C4956B]">
          <CategoryIcon slug={slug} />
        </span>
      </span>
      <span className="max-w-[7.5rem] text-[10px] font-semibold tracking-[0.04em] text-[#8A5F35] uppercase sm:max-w-[9.5rem] sm:text-[11px]">
        {label}
      </span>
    </Link>
  );
}

function CategoryIcon({ slug }: { slug: string }) {
  const props = {
    viewBox: '0 0 80 80',
    className: 'size-12 text-[#8A5F35] sm:size-14 lg:size-[72px]',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (slug) {
    case 'ready-to-wear-daily-wear':
      // Straight kurti
      return (
        <svg {...props}>
          <path d="M33 15l-9 4-10 22 7 3 6-12-2 33h30l-2-33 6 12 7-3-10-22-9-4c-2 5-12 5-14 0z" />
          <path d="M40 19v14" />
          <path d="M26 59h28" />
        </svg>
      );
    case 'ready-to-wear-party-suits':
      // Flared anarkali
      return (
        <svg {...props}>
          <path d="M34 13l-8 4-8 18 6 3 5-9 2 8c-3 11-9 20-14 27 14 5 32 5 46 0-5-7-11-16-14-27l2-8 5 9 6-3-8-18-8-4c-2 5-10 5-12 0z" />
          <path d="M31 37h18" />
          <path d="M36 37c-1 8-3 15-5 23" />
          <path d="M44 37c1 8 3 15 5 23" />
          <path d="M20.5 59c12 4 27 4 39 0" />
        </svg>
      );
    case 'new-drop':
      // Hanger with a sparkle
      return (
        <svg {...props}>
          <path d="M40 32v-4c5-1 7-4 7-7a7 7 0 0 0-14 0" />
          <path d="M40 32L15 51c-3 2-2 6 2 6h46c4 0 5-4 2-6z" />
          <path d="M60 14c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7z" />
        </svg>
      );
    case 'ready-festive-eid-wear':
      // Crescent and star
      return (
        <svg {...props}>
          <path d="M50 57a23 23 0 1 1 0-34 18 18 0 1 0 0 34z" />
          <path d="M56.0 31.0L58.4 36.8L64.6 37.2L59.8 41.2L61.3 47.3L56.0 44.0L50.7 47.3L52.2 41.2L47.4 37.2L53.6 36.8z" />
        </svg>
      );
    case 'cotton-unstitched-stitched-collection':
      // Thread spool and needle
      return (
        <svg {...props}>
          <rect x="15" y="15" width="32" height="8" rx="2" />
          <rect x="15" y="57" width="32" height="8" rx="2" />
          <path d="M19 23v34" />
          <path d="M43 23v34" />
          <path d="M19 34l24-5" />
          <path d="M19 42l24-5" />
          <path d="M19 50l24-5" />
          <path d="M43 51c12 2 6-26 18-26" />
          <path d="M61 65l-2-39c0-5 4-5 4 0z" />
        </svg>
      );
    case 'tbz-best-seller-hit-designs':
      // Rosette
      return (
        <svg {...props}>
          <circle cx="40" cy="32" r="18" />
          <path d="M40.0 22.5L42.6 28.9L49.5 29.4L44.3 33.9L45.9 40.6L40.0 37.0L34.1 40.6L35.7 33.9L30.5 29.4L37.4 28.9z" />
          <path d="M29 47l-5 20 16-8 16 8-5-20" />
        </svg>
      );
    default:
      // Grid of collections
      return (
        <svg {...props}>
          <rect x="20" y="20" width="18" height="18" rx="3" />
          <rect x="42" y="20" width="18" height="18" rx="3" />
          <rect x="20" y="42" width="18" height="18" rx="3" />
          <rect x="42" y="42" width="18" height="18" rx="3" />
        </svg>
      );
  }
}
