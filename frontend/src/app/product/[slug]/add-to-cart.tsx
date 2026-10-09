'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { SizeGuideButton } from '@/components/size-guide-button';
import { addToCart, openCartDrawer, readCart } from '@/lib/cart';
import { useProductColour } from './product-colour';
import type { ProductDetail, SizeChart } from '@/lib/types';

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

type Variant = ProductDetail['variants'][number];

export function AddToCart({
  product,
  sizeChart,
}: {
  product: ProductDetail;
  sizeChart: SizeChart;
}) {
  const allVariants = useMemo(
    () => product.variants ?? [],
    [product.variants],
  );
  // Each colour has its own sizes and stock (Black M is not Green M), so
  // everything below works on the picked colour's rows.
  const colours = useMemo(() => uniqueColours(allVariants), [allVariants]);
  const [picked, setPicked] = useProductColour();
  const colour =
    colours.find((item) => same(item, picked ?? '')) ?? colours[0] ?? null;
  const variants = useMemo(
    () =>
      colour
        ? allVariants.filter((variant) => same(variant.color ?? '', colour))
        : allVariants,
    [allVariants, colour],
  );

  // Every size the product is made in, and the subset that can actually be
  // bought. They were previously the same list, so a size with no stock was
  // offered and only refused at checkout.
  const allSizes = useMemo(() => uniqueSizes(variants), [variants]);
  const inStockSizes = useMemo(
    () => uniqueSizes(variants.filter((variant) => variant.stockQty > 0)),
    [variants],
  );
  const sizeOptions = useMemo(() => displaySizes(allSizes), [allSizes]);

  // The merchant's own low-stock threshold, so "selling fast" means the same
  // thing here as it does in the admin's alerts.
  const lowAt = product.lowStockThreshold > 0 ? product.lowStockThreshold : 5;
  const lowSizes = useMemo(() => {
    // A size can exist in more than one colour, so walk unique sizes and take
    // the variant the cart would actually pick. Mapping every variant listed
    // the same size once per colour.
    const rows: { size: string; qty: number }[] = [];

    for (const size of uniqueSizes(variants)) {
      const chosen = pickVariant(variants, size);

      if (chosen && chosen.stockQty > 0 && chosen.stockQty < lowAt) {
        rows.push({ size, qty: chosen.stockQty });
      }
    }

    return rows;
  }, [variants, lowAt]);

  const [size, setSize] = useState(() =>
    inStockSizes.length === 1 ? inStockSizes[0] : '',
  );
  const [added, setAdded] = useState(false);
  const [buying, setBuying] = useState(false);
  const router = useRouter();

  const variant = pickVariant(variants, size);
  const needsSize = allSizes.length > 0;
  const soldOut =
    variants.length > 0 && !variants.some((row) => row.stockQty > 0);
  const selectedLow = Boolean(
    size && variant && variant.stockQty > 0 && variant.stockQty < lowAt,
  );
  // A variant must exist AND have stock: picking the first match regardless
  // is what let an empty size reach the bag.
  const canAdd = soldOut
    ? false
    : !needsSize
      ? // A colour without sizes still needs a row with stock to sell from.
        variants.length === 0 || Boolean(variant)
      : // No size picked must not quietly mean "the first one in stock".
        Boolean(size && variant && variant.stockQty > 0);

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canAdd) return;

        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const buyNow = submitter?.getAttribute('value') === 'buy';
        const item = {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: variant?.priceOverride ?? product.sellingPrice,
          compareAt: product.compareAtPrice,
          qty: 1,
          image: product.thumbnail,
          variantId: variant?.id,
          size: variant?.size ?? (size || null),
          color: variant?.color ?? colour,
        };

        if (buyNow) {
          // Already in the bag (Add to bag, then Buy now) should not become
          // two pieces at checkout.
          const inBag = readCart().some(
            (row) =>
              row.productId === item.productId &&
              row.variantId === item.variantId,
          );
          if (!inBag) addToCart(item);
          setBuying(true);
          router.push('/checkout');
          return;
        }

        addToCart(item);
        setAdded(true);
        openCartDrawer();
      }}
    >
      {colours.length > 1 ? (
        <div>
          <p
            id="product-colour-label"
            className="text-xs font-semibold tracking-wide uppercase"
          >
            Colour: <span className="font-normal normal-case">{colour}</span>
          </p>
          <div
            className="mt-3 flex flex-wrap gap-3"
            role="radiogroup"
            aria-labelledby="product-colour-label"
          >
            {colours.map((option) => {
              const selected = same(option, colour ?? '');
              const available = allVariants.some(
                (row) => same(row.color ?? '', option) && row.stockQty > 0,
              );

              return (
                <label
                  key={option}
                  title={available ? option : `${option} (sold out)`}
                  className="relative cursor-pointer"
                >
                  <input
                    type="radio"
                    name="colour"
                    value={option}
                    checked={selected}
                    onChange={() => {
                      setPicked(option);
                      // A size picked in one colour may be sold out in this
                      // one; and the "added" note belongs to the old choice.
                      const stillThere = allVariants.some(
                        (row) =>
                          same(row.color ?? '', option) &&
                          same(row.size ?? '', size) &&
                          row.stockQty > 0,
                      );
                      if (!stillThere) setSize('');
                      setAdded(false);
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className={`block size-9 rounded-full border border-black/10 ring-2 ring-offset-2 transition-all peer-focus-visible:ring-accent-ink ${
                      selected ? 'ring-ink' : 'ring-transparent hover:ring-border-subtle'
                    } ${available ? '' : 'opacity-40'}`}
                    style={{ background: swatch(option) }}
                  />
                  {!available ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 top-1/2 h-px -rotate-45 bg-ink-muted"
                    />
                  ) : null}
                  <span className="sr-only">
                    {option}
                    {available ? '' : ' (sold out)'}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      ) : colour ? (
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <span
            className="size-4 rounded-full border border-black/10"
            style={{ background: swatch(colour) }}
          />
          {colour}
        </p>
      ) : null}

      {needsSize ? (
        <div>
          <div className="flex items-center justify-between gap-3">
            <p
              id="product-size-label"
              className="text-xs font-semibold tracking-wide uppercase"
            >
              Size
            </p>
            <SizeGuideButton chart={sizeChart} />
          </div>
          <div
            className="mt-3 flex flex-wrap gap-2"
            role="radiogroup"
            aria-labelledby="product-size-label"
          >
            {sizeOptions.map((option) => {
              const available = inStockSizes.some((item) => same(item, option));
              const selected = same(size, option);
              const low = lowSizes.some((item) => same(item.size, option));

              return (
                <label
                  key={option}
                  className={`relative inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center border px-3 text-sm ${
                    !available
                      ? 'cursor-not-allowed border-border-subtle text-ink-muted/45'
                      : selected
                        ? 'border-ink bg-ink text-white'
                        : 'border-border-subtle text-ink hover:border-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="size"
                    value={option}
                    checked={selected}
                    disabled={!available}
                    onChange={() => {
                      setSize(option);
                      // The confirmation belongs to the size that was added.
                      // Leaving it up while a different size is selected
                      // claims that size is in the bag when it is not.
                      setAdded(false);
                    }}
                    className="sr-only"
                  />
                  <span>{option}</span>
                  {low && !selected ? (
                    <span
                      aria-hidden
                      className="absolute -top-1 -right-1 size-2 rounded-full bg-accent-ink"
                    />
                  ) : null}
                  {!available ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-1 top-1/2 h-px origin-center -rotate-12 bg-ink-muted/50"
                    />
                  ) : null}
                </label>
              );
            })}
          </div>
          {soldOut ? (
            <p className="mt-2 text-xs text-ink-muted">
              {colours.length > 1
                ? `Every size in ${colour} is out of stock at the moment.`
                : 'Every size is out of stock at the moment.'}
            </p>
          ) : selectedLow ? (
            <p className="mt-2 text-xs font-semibold text-accent-ink">
              Selling fast — only {variant?.stockQty} left in {size}.
            </p>
          ) : lowSizes.length > 0 && !size ? (
            <p className="mt-2 text-xs font-semibold text-accent-ink">
              Selling fast —{' '}
              {lowSizes
                .map((item) => `only ${item.qty} left in ${item.size}`)
                .join(', ')}
              .
            </p>
          ) : inStockSizes.length > 1 && !size ? (
            <p className="mt-2 text-xs text-ink-muted">Select a size</p>
          ) : null}
        </div>
      ) : null}

      {soldOut ? (
        <button
          type="submit"
          disabled
          className="h-12 bg-ink text-xs font-semibold tracking-[0.18em] text-white uppercase disabled:cursor-not-allowed disabled:opacity-40"
        >
          Out of stock
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="submit"
            name="intent"
            value="add"
            disabled={!canAdd || buying}
            className="h-12 border border-ink bg-white text-xs font-semibold tracking-[0.18em] text-ink uppercase transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-ink"
          >
            {added ? 'Added to bag' : 'Add to bag'}
          </button>
          <button
            type="submit"
            name="intent"
            value="buy"
            disabled={!canAdd || buying}
            className="h-12 bg-ink text-xs font-semibold tracking-[0.18em] text-white uppercase disabled:cursor-not-allowed disabled:opacity-40"
          >
            {buying ? 'Going to checkout…' : 'Buy now'}
          </button>
        </div>
      )}
    </form>
  );
}

function uniqueColours(variants: Variant[]) {
  const seen = new Map<string, string>();
  for (const variant of variants) {
    const value = variant.color?.trim();
    if (value && !seen.has(value.toLowerCase())) seen.set(value.toLowerCase(), value);
  }
  return [...seen.values()];
}

function uniqueSizes(variants: Variant[]) {
  const seen = new Map<string, string>();
  for (const variant of variants) {
    const value = variant.size?.trim();
    if (value && !seen.has(value.toLowerCase())) seen.set(value.toLowerCase(), value);
  }
  return [...seen.values()];
}

function displaySizes(offered: string[]) {
  const extras = offered.filter(
    (size) => !STANDARD_SIZES.some((item) => same(item, size)),
  );
  return [...STANDARD_SIZES, ...extras];
}

function same(left: string, right: string) {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

function pickVariant(variants: Variant[], size: string) {
  const matches = size
    ? variants.filter((variant) => same(variant.size ?? '', size))
    : variants;

  // Only ever return something buyable. Falling back to matches[0] handed
  // back a zero-stock variant, which checkout then rejected.
  return matches.find((row) => row.stockQty > 0) ?? null;
}

function swatch(name: string): string {
  const key = name.toLowerCase();
  const map: Record<string, string> = {
    beige: '#d4c4a8',
    black: '#1a1a1a',
    'deep black': '#111',
    blue: '#3b6b8c',
    'light blue': '#8fb4d4',
    navy: '#1e3a5f',
    green: '#4a6b3a',
    olive: '#6b7a3d',
    maroon: '#7a2a3a',
    red: '#9b2c2c',
    pink: '#d48aa8',
    rose: '#c97b84',
    gold: '#c4956b',
    cream: '#f5ede3',
    ivory: '#f3e6c9',
    white: '#f8f4ee',
    teal: '#3d6b6b',
    grey: '#8a8680',
    gray: '#8a8680',
    brown: '#6b4a32',
    camel: '#c8956c',
    sand: '#d4a574',
  };
  return map[key] ?? '#c4956b';
}
