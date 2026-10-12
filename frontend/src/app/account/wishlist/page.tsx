import Link from 'next/link';
import { removeWishlistItem } from '@/app/actions/account';
import { apiFetch } from '@/lib/api';
import type { WishlistRow } from '@/lib/types';
import { Price } from '@/components/price';
import { Photo } from '@/components/photo';

export default async function WishlistPage() {
  const { rows } = await apiFetch<{ rows: WishlistRow[] }>('/store/wishlist');

  return (
    <section className="border border-border-subtle bg-white p-5 sm:p-8">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase">
        Saved
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Wishlist</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Pieces you want to come back to.
      </p>

      {rows.length === 0 ? (
        <div className="mt-8 border border-dashed border-border-subtle bg-canvas px-5 py-10 text-center">
          <p className="text-sm text-ink-muted">Nothing saved yet.</p>
          <Link
            href="/shop"
            className="mt-4 inline-block text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
          >
            Browse the catalog
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2">
          {rows.map((row) => (
            <li key={row.id} className="border border-border-subtle bg-canvas">
              <Link
                href={row.product ? `/product/${row.product.slug}` : '/shop'}
                className="group block"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-surface-warm">
                  {row.product?.thumbnail ? (
                    <Photo
                      src={row.product.thumbnail}
                      alt={row.product.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-xs tracking-widest text-ink-muted uppercase">
                      TBZ
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-display text-lg group-hover:text-accent-ink">
                    {row.product?.name ?? 'Product'}
                  </p>
                  {row.product ? (
                    <div className="mt-1">
                      <Price
                        selling={row.product.sellingPrice}
                        compareAt={row.product.compareAtPrice}
                      />
                    </div>
                  ) : null}
                </div>
              </Link>
              <form
                action={removeWishlistItem.bind(null, row.productId)}
                className="border-t border-border-subtle px-4 py-3"
              >
                <button
                  type="submit"
                  className="text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase hover:text-ink"
                >
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
