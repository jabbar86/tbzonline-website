import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { cache } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, apiFetch, publicFetch } from '@/lib/api';
import { safeInstagramHref } from '@/lib/safe-url';
import { SESSION_COOKIE } from '@/lib/session';
import type {
  Paginated,
  ProductCard as ProductCardType,
  ProductDetail,
  ProductReview,
} from '@/lib/types';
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
import { ProductCard } from '@/components/product-card';
import { Price } from '@/components/price';
import { Reveal } from '@/components/reveal';

/** One API call per request, shared by the page and its metadata. */
const getProduct = cache(async (slug: string): Promise<ProductDetail> => {
  try {
    return await publicFetch<ProductDetail>(
      `/store/products/${encodeURIComponent(slug)}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

/** Up to four pieces to look at next: best sellers of the same category, then of the shop. */
async function getRelated(product: ProductDetail): Promise<ProductCardType[]> {
  const list = (query: string) =>
    publicFetch<Paginated<ProductCardType>>(
      `/store/products?sort=best_selling&inStock=true&limit=8${query}`,
    )
      .then((result) => result.rows.filter((row) => row.id !== product.id))
      .catch(() => [] as ProductCardType[]);

  const same = product.category
    ? await list(`&category=${encodeURIComponent(product.category.slug)}`)
    : [];
  if (same.length >= 4) return same.slice(0, 4);

  const others = await list('');
  return [
    ...same,
    ...others.filter((row) => !same.some((item) => item.id === row.id)),
  ].slice(0, 4);
}

/** Plain text of a description, for search snippets. */
function snippet(text: string | null | undefined, max = 155): string {
  const plain = (text ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > max ? `${plain.slice(0, max - 1).trimEnd()}…` : plain;
}

function productSummary(product: ProductDetail): string {
  const price = Number(product.sellingPrice).toLocaleString('en-IN');
  const fallback = `Shop ${product.name}${product.category ? ` from our ${product.category.name} collection` : ''}${product.fabricType ? ` in ${product.fabricType}` : ''} at TBZ Online for ₹${price}. Pakistani & ethnic wear with free shipping on all orders.`;
  return snippet(product.description) || snippet(fallback);
}

/**
 * Each product its own title, description, photo and one canonical address,
 * so search engines see distinct pages rather than copies of the homepage.
 */
export async function generateMetadata({
  params,
}: PageProps<'/product/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  const description = productSummary(product);
  const image = product.thumbnail ?? product.images?.[0]?.url;
  return {
    title: `${product.name} | TBZ Online`,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      url: `/product/${product.slug}`,
      ...(image ? { images: [{ url: image, alt: product.name }] } : {}),
    },
  };
}

export default async function ProductPage({
  params,
}: PageProps<'/product/[slug]'>) {
  const { slug } = await params;
  const product = await getProduct(slug);

  const signedIn = Boolean((await cookies()).get(SESSION_COOKIE)?.value);

  const [wishlist, reviews, related] = await Promise.all([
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
    getRelated(product),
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

  // Google's product details (price, stock, rating) for rich results.
  const inStock = product.variants?.length
    ? product.variants.some((row) => row.stockQty > 0)
    : !product.trackInventory || product.stockQty > 0;
  const rated = reviews.rows.filter((review) => review.rating > 0);
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: productSummary(product),
    sku: product.sku,
    image: (product.images ?? []).map((image) => image.url).slice(0, 6),
    brand: { '@type': 'Brand', name: 'TBZ Online' },
    ...(product.category ? { category: product.category.name } : {}),
    offers: {
      '@type': 'Offer',
      url: `https://tbzonline.com/product/${product.slug}`,
      priceCurrency: 'INR',
      price: Number(product.sellingPrice).toFixed(2),
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
    // Only from real published reviews: Google forbids made-up ratings, so a
    // product with none has no aggregateRating (Search Console lists that
    // as a non-critical "missing field", which is expected).
    ...(rated.length
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: (
              rated.reduce((sum, review) => sum + review.rating, 0) / rated.length
            ).toFixed(1),
            reviewCount: rated.length,
            bestRating: 5,
            worstRating: 1,
          },
          // The latest few, so the rating has reviews behind it.
          review: rated.slice(0, 5).map((review) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: review.customerName },
            datePublished: review.createdAt.slice(0, 10),
            reviewRating: {
              '@type': 'Rating',
              ratingValue: review.rating,
              bestRating: 5,
              worstRating: 1,
            },
            ...(review.body ? { reviewBody: review.body } : {}),
          })),
        }
      : {}),
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12">
      <script
        type="application/ld+json"
        // Escaped so a product name can never close the script tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c'),
        }}
      />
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
              {reviews.rows.map((review, index) => (
                <li key={review.id} className="border-t border-border-subtle pt-4">
                  <Reveal delay={Math.min(index, 4) * 60}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars rating={review.rating} />
                    <p className="text-sm font-semibold">
                      {review.customerName}
                    </p>
                  </div>
                  {review.body ? (
                    <p className="mt-1 text-sm text-ink-muted">{review.body}</p>
                  ) : null}
                  {review.photoUrls?.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {review.photoUrls.map((url, index) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noreferrer nofollow"
                          className="block size-20 overflow-hidden border border-border-subtle"
                        >
                          {/* Plain img: customer photos are already small,
                              and the Hobby plan's image quota is for the
                              catalogue. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Photo ${index + 1} from ${review.customerName}`}
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  ) : null}
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </section>
        </div>
      </div>
      </ProductColourProvider>

      {related.length > 0 ? (
        <section className="mt-12 border-t border-border-subtle pt-10 sm:mt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl">
              You may also like
            </h2>
            <Link
              href={
                product.category
                  ? `/shop?category=${encodeURIComponent(product.category.slug)}`
                  : '/shop'
              }
              className="shrink-0 text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
