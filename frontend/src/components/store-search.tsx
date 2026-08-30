'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { searchProducts } from '@/app/actions/search';
import { formatCurrency } from '@/lib/format';
import type { ProductCard } from '@/lib/types';

export function StoreSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [value, setValue] = useState(params.get('search') ?? '');
  const [hits, setHits] = useState<ProductCard[]>([]);

  const query = value.trim();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open || query.length < 1) {
      setHits([]);
      return;
    }

    const handle = window.setTimeout(() => {
      const id = ++requestId.current;
      void searchProducts(query).then((rows) => {
        if (id === requestId.current) setHits(rows);
      });
    }, 200);

    return () => window.clearTimeout(handle);
  }, [open, query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const goToShop = (term = query) => {
    const next = term.trim();
    setOpen(false);
    router.push(next ? `/shop?search=${encodeURIComponent(next)}` : '/shop');
  };

  const panel =
    open && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[80]">
            <button
              type="button"
              aria-label="Close search"
              className="absolute inset-0 bg-ink/50"
              onClick={() => setOpen(false)}
            />
            <div className="relative flex max-h-[min(32rem,85dvh)] w-full flex-col bg-canvas shadow-lg">
              <form
                className="flex h-14 items-center gap-2 border-b border-border-subtle px-3 sm:h-16 sm:px-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  goToShop();
                }}
              >
                <Search className="size-4 shrink-0 text-ink-muted" />
                <input
                  ref={input}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  placeholder="Search products"
                  aria-autocomplete="list"
                  aria-controls={listId}
                  className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
                />
                <button
                  type="button"
                  className="flex size-10 shrink-0 items-center justify-center text-ink"
                  aria-label="Close search"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-5" />
                </button>
              </form>

              <div id={listId} className="min-h-0 flex-1 overflow-y-auto">
                {query.length > 0 ? (
                  <div className="py-2">
                    {hits.length === 0 ? (
                      <p className="px-4 py-3 text-sm text-ink-muted">
                        No products match “{query}”.
                      </p>
                    ) : (
                      <ul>
                        {hits.map((product) => (
                          <li key={product.id}>
                            <Link
                              href={`/product/${product.slug}`}
                              className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-surface-warm"
                              onClick={() => setOpen(false)}
                            >
                              <span className="min-w-0 truncate">
                                {product.name}
                              </span>
                              <span className="shrink-0 text-ink-muted">
                                {formatCurrency(product.sellingPrice)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    <button
                      type="button"
                      className="w-full px-4 py-3 text-left text-xs font-semibold tracking-[0.14em] text-accent-ink uppercase"
                      onClick={() => goToShop()}
                    >
                      View all results
                    </button>
                  </div>
                ) : (
                  <p className="px-4 py-4 text-sm text-ink-muted">
                    Type a name or SKU to search the catalog.
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        aria-expanded={open}
        className="flex size-10 items-center justify-center text-ink-soft hover:text-ink"
        onClick={() => setOpen((current) => !current)}
      >
        <Search className="size-5" />
      </button>
      {panel}
    </>
  );
}
