import Link from 'next/link';
import { formatCurrency } from '@/lib/format';
import type { ProductCard as ProductCardType } from '@/lib/types';

export function ProductCard({
  product,
  badge,
}: {
  product: ProductCardType;
  badge?: string;
}) {
  const href = product.thumbnail?.startsWith('/home/')
    ? `/shop?search=${encodeURIComponent(product.name)}`
    : `/product/${product.slug}`;

  return (
    <Link href={href} className="group flex flex-col gap-3">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-surface-warm">
        {product.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.thumbnail}
            alt={product.name}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-xs tracking-widest text-ink-muted uppercase">
            TBZ
          </div>
        )}
        {badge ? (
          <span className="absolute top-3 left-3 bg-ink px-2 py-1 text-[10px] font-semibold tracking-widest text-white">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-sm text-ink group-hover:text-accent-ink sm:text-base">
          {product.name}
        </h3>
        <p className="text-sm text-ink-soft">
          {formatCurrency(product.sellingPrice)}
          {product.compareAtPrice ? (
            <span className="ml-2 text-ink-muted line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
