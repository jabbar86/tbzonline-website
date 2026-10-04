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
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-5 sm:py-16">
      <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-7">
        {rows.map((category) => (
          <CategoryLink
            key={category.slug}
            href={`/shop?category=${category.slug}`}
            label={category.name}
            slug={category.slug}
          />
        ))}
        <CategoryLink
          href="/shop"
          label="View all collections"
          slug="view-all"
        />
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
      return (
        <svg {...props}>
          <path d="M32 16h16l6 8v8H26v-8z" />
          <path d="M28 32h24v10H28z" />
          <path d="M28 42h10v22H24z" />
          <path d="M42 42h10v22h14" />
          <path d="M24 64h14" />
          <path d="M42 64h14" />
        </svg>
      );
    case 'ready-to-wear-party-suits':
      return (
        <svg {...props}>
          <path d="M32 14h16l5 8v7H27v-7z" />
          <path d="M28 29h24v8H28z" />
          <path d="M28 37c0 10-6 20-10 27" />
          <path d="M52 37c0 10 6 20 10 27" />
          <path d="M38 37v27" />
          <path d="M18 64h16" />
          <path d="M46 64h16" />
        </svg>
      );
    case 'new-drop':
      return (
        <svg {...props}>
          <path d="M33 12h14l5 9v10H28V21z" />
          <path d="M29 31h22v16H29z" />
          <path d="M29 47c-2 6-8 12-12 16" />
          <path d="M51 47c2 6 8 12 12 16" />
          <path d="M40 47v16" />
          <path d="M17 63h16" />
          <path d="M47 63h16" />
        </svg>
      );
    case 'ready-festive-eid-wear':
      return (
        <svg {...props}>
          <path d="M34 12h12l4 7v6H30v-6z" />
          <path d="M32 25c8 4 8 4 16 0" />
          <path d="M30 25c-2 14-10 28-14 38h48c-4-10-12-24-14-38" />
          <path d="M40 25v38" />
        </svg>
      );
    case 'cotton-unstitched-stitched-collection':
      return (
        <svg {...props}>
          <path d="M30 18h20l6 8v8H24v-8z" />
          <path d="M26 34h28v10H26z" />
          <path d="M26 44c2 8 6 16 8 20h12c2-4 6-12 8-20" />
          <path d="M24 34v8" />
          <path d="M56 34v8" />
        </svg>
      );
    case 'tbz-best-seller-hit-designs':
      return (
        <svg {...props}>
          <path d="M28 18h24l4 8-6 4H30l-6-4z" />
          <path d="M28 30h24v22H28z" />
          <path d="M28 40h24" />
          <path d="M32 52v12" />
          <path d="M48 52v12" />
          <path d="M28 64h8" />
          <path d="M44 64h8" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="26" y="28" width="28" height="24" rx="2" />
          <path d="M30 28v-4h20v4" />
          <path d="M40 24v8" />
          <path d="M36 36h8" />
        </svg>
      );
  }
}
