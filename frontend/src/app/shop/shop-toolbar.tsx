'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { shopHref } from './shop-query';

const LIMITS = ['9', '12', '18', '24'];

export function ShopToolbar({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const limit = params.get('limit') ?? '9';
  const cols = params.get('cols') ?? '3';
  const sort = params.get('sort') ?? 'latest';

  return (
    <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 text-sm lg:flex-row lg:items-center lg:justify-between">
      <p className="text-ink-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span> / </span>
        <Link href="/shop" className="hover:text-ink">
          Shop
        </Link>
        {page > 1 ? <span> / Page {page}</span> : null}
      </p>

      <div className="hidden flex-wrap items-center gap-4 lg:flex">
        <div className="flex items-center gap-2 text-ink-muted">
          <span>Show:</span>
          {LIMITS.map((value, index) => (
            <span key={value} className="flex items-center gap-2">
              {index > 0 ? <span>/</span> : null}
              <Link
                rel="nofollow"
                href={shopHref(params, { limit: value })}
                className={limit === value ? 'font-semibold text-ink' : 'hover:text-ink'}
              >
                {value}
              </Link>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <ViewLink cols="1" current={cols} label="List view" bars={1} />
          <ViewLink cols="2" current={cols} label="2 columns" bars={2} />
          <ViewLink cols="3" current={cols} label="3 columns" bars={3} />
          <ViewLink cols="4" current={cols} label="4 columns" bars={4} />
        </div>

        <select
          value={sort}
          className="h-9 border border-border-subtle bg-white px-2 text-sm"
          onChange={(event) => {
            router.push(shopHref(params, { sort: event.target.value }));
          }}
        >
          <option value="latest">Sort by latest</option>
          <option value="best_selling">Best selling</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>

        <div className="flex items-center gap-2 text-ink-muted">
          <Link
            href={shopHref(params, { page: page > 2 ? String(page - 1) : null })}
            aria-disabled={page <= 1}
            className={page <= 1 ? 'pointer-events-none opacity-30' : 'hover:text-ink'}
          >
            Prev
          </Link>
          <span className="text-ink">
            Page {page} of {totalPages}
          </span>
          <Link
            href={shopHref(params, { page: String(page + 1) })}
            aria-disabled={page >= totalPages}
            className={page >= totalPages ? 'pointer-events-none opacity-30' : 'hover:text-ink'}
          >
            Next
          </Link>
        </div>
      </div>
    </div>
  );
}

function ViewLink({
  cols,
  current,
  label,
  bars,
}: {
  cols: string;
  current: string;
  label: string;
  bars: number;
}) {
  const params = useSearchParams();
  const active = current === cols;

  return (
    <Link
      rel="nofollow"
      href={shopHref(params, { cols })}
      aria-label={label}
      className={`flex size-8 items-center justify-center gap-px ${
        active ? 'text-ink' : 'text-ink-muted hover:text-ink'
      }`}
    >
      {Array.from({ length: bars }, (_, index) => (
        <span key={index} className="h-3.5 w-1 bg-current" />
      ))}
    </Link>
  );
}
