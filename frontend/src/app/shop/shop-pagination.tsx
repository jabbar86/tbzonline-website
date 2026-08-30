import Link from 'next/link';
import { shopHref } from './shop-query';

export function ShopPagination({
  page,
  totalPages,
  total,
  limit,
  current,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  current: URLSearchParams;
}) {
  const first = total === 0 ? 0 : (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  return (
    <div className="mt-10 flex flex-col items-center gap-4 border-t border-border-subtle pt-8">
      <p className="text-sm text-ink-muted">
        Showing {first}–{last} of {total} {total === 1 ? 'product' : 'products'}
      </p>

      <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
        <PageLink
          href={shopHref(current, { page: page > 2 ? String(page - 1) : null })}
          disabled={page <= 1}
        >
          Previous
        </PageLink>

        {pageNumbers(page, totalPages).map((entry, index) =>
          entry === null ? (
            <span key={`gap-${index}`} className="px-1 text-sm text-ink-muted" aria-hidden>
              …
            </span>
          ) : (
            <PageLink
              key={entry}
              href={shopHref(current, { page: entry > 1 ? String(entry) : null })}
              current={entry === page}
            >
              {entry}
            </PageLink>
          ),
        )}

        <PageLink
          href={shopHref(current, { page: String(page + 1) })}
          disabled={page >= totalPages}
        >
          Next
        </PageLink>
      </nav>
    </div>
  );
}

function PageLink({
  href,
  children,
  current,
  disabled,
}: {
  href: string;
  children: React.ReactNode;
  current?: boolean;
  disabled?: boolean;
}) {
  const base =
    'inline-flex h-10 min-w-10 items-center justify-center border px-3 text-sm';

  if (disabled) {
    return (
      <span className={`${base} border-border-subtle text-ink-muted/40`} aria-disabled>
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={
        current
          ? `${base} border-ink bg-ink text-white`
          : `${base} border-border-subtle text-ink-soft hover:border-ink hover:text-ink`
      }
    >
      {children}
    </Link>
  );
}

function pageNumbers(page: number, pageCount: number): (number | null)[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const window = new Set([1, pageCount, page, page - 1, page + 1]);
  const pages = [...window]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  return pages.flatMap((value, index) =>
    index > 0 && value - pages[index - 1] > 1 ? [null, value] : [value],
  );
}
