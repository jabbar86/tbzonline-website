import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { ApiError, apiFetch, publicFetch } from '@/lib/api';
import { safeInstagramHref } from '@/lib/safe-url';
import { SESSION_COOKIE } from '@/lib/session';
import type { ProductDetail, ProductReview } from '@/lib/types';
import { AddToCart } from './add-to-cart';
import { TrackEvent } from '@/components/track-event';
import { CURRENCY } from '@/lib/analytics';
import { WishlistButton } from './wishlist-button';
import { ProductDescription } from './product-description';
import { ColourGallery, ProductColourProvider } from './product-colour';
import { fetchReviewEligibility } from '@/app/actions/reviews';
import { InstagramIcon } from '@/components/instagram-icon';
import { Stars } from '@/components/stars';
import { ReviewForm } from './review-form';
import { Price } from '@/components/price';

export default async function ProductPage({
  params,
}: PageProps<'/product/[slug]'>) {
  const { slug } = await params;

  let product: ProductDetail;
  try {
    product = await publicFetch<ProductDetail>(`/store/products/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const signedIn = Boolean((await cookies()).get(SESSION_COOKIE)?.value);

  const [wishlist, reviews] = await Promise.all([
    // Only asked for when it can be answered; a signed-out visitor gets the
    // sign-in prompt instead and no wasted request.
    signedIn
      ? apiFetch<{ rows: { productId: string }[] }>(
          '/store/wishlist',
          { method: 'GET' },
          { authRedirect: false },
        ).catch(() => ({ rows: [] as { productId: string }[] }))
      : Promise.resolve({ rows: [] as { productId: string }[] }),
    publicFetch<{ rows: ProductReview[] }>(
      `/store/products/${encodeURIComponent(slug)}/reviews`,
    ).catch(() => ({ rows: [] as ProductReview[] })),
  ]);

  // The chosen thumbnail first, then the rest in their saved order.
  const rows = product.images ?? [];
  const images = [
    ...rows.filter((row) => row.isThumbnail),
    ...rows.filter((row) => !row.isThumbnail),
  ].map((row) => ({ url: row.url, color: row.color ?? null }));
  if (images.length === 0 && product.thumbnail) {
    images.push({ url: product.thumbnail, color: null });
  }
  // Open on a colour that can actually be bought.
  const variants = product.variants ?? [];
  const initialColour =
    variants.find((variant) => variant.color && variant.stockQty > 0)?.color ??
    variants.find((variant) => variant.color)?.color ??
    null;
  const instagramHref = safeInstagramHref(product.instagramUrl);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12">
      <ProductColourProvider initial={initialColour}>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ColourGallery images={images} alt={product.name} />

      <div className="flex flex-col gap-6">
        <p className="text-xs tracking-[0.18em] text-accent-ink uppercase">
          {product.category?.name ?? 'Collection'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl">{product.name}</h1>
        <Price
          selling={product.sellingPrice}
          compareAt={product.compareAtPrice}
          size="lg"
        />
        {product.description ? (
          <ProductDescription text={product.description} />
        ) : null}
        {instagramHref ? (
          <a
            href={instagramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="-mt-3 inline-flex w-fit items-center gap-2 text-sm text-accent-ink hover:underline"
          >
            <InstagramIcon />
            View on Instagram
          </a>
        ) : null}
        <TrackEvent
          event="view_item"
          params={{
            currency: CURRENCY,
            value: Number(product.sellingPrice),
            items: [
              {
                item_id: product.id,
                item_name: product.name,
                item_category: product.category?.name,
                price: Number(product.sellingPrice),
                quantity: 1,
              },
            ],
          }}
        />
        <AddToCart product={product} />

        <WishlistButton
          productId={product.id}
          slug={product.slug}
          signedIn={signedIn}
          initiallyWishlisted={wishlist.rows.some(
            (row) => row.productId === product.id,
          )}
        />
        <dl className="grid grid-cols-2 gap-3 text-sm text-ink-soft">
          <div>
            <dt className="text-xs tracking-wide text-ink-muted uppercase">SKU</dt>
            <dd>{product.sku}</dd>
          </div>
          {product.fabricType ? (
            <div>
              <dt className="text-xs tracking-wide text-ink-muted uppercase">
                Fabric
              </dt>
              <dd>{product.fabricType}</dd>
            </div>
          ) : null}
        </dl>

        <section id="reviews" className="scroll-mt-24">
          <h2 className="font-display text-2xl">Reviews</h2>
          <ReviewForm
            slug={product.slug}
            signedIn={signedIn}
            eligibility={signedIn ? await fetchReviewEligibility(slug) : null}
          />
          {reviews.rows.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No published reviews yet.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-4">
              {reviews.rows.map((review) => (
                <li key={review.id} className="border-t border-border-subtle pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars rating={review.rating} />
                    <p className="text-sm font-semibold">
                      {review.customerName}
                    </p>
                  </div>
                  {review.body ? (
                    <p className="mt-1 text-sm text-ink-muted">{review.body}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
        </div>
      </div>
      </ProductColourProvider>
    </main>
  );
}
