'use client';

import { useMemo, useState } from 'react';
import { addToCart } from '@/lib/cart';
import type { ProductDetail } from '@/lib/types';

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

type Variant = ProductDetail['variants'][number];

export function AddToCart({ product }: { product: ProductDetail }) {
  const variants = product.variants ?? [];
  const offeredSizes = useMemo(() => uniqueSizes(variants), [variants]);
  const sizeOptions = useMemo(() => displaySizes(offeredSizes), [offeredSizes]);
  const colour = variants.find((row) => row.color)?.color ?? null;

  const [size, setSize] = useState(() =>
    offeredSizes.length === 1 ? offeredSizes[0] : '',
  );
  const [added, setAdded] = useState(false);

  const variant = pickVariant(variants, size);
  const needsSize = offeredSizes.length > 0;
  const canAdd = !needsSize || Boolean(variant);

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!canAdd) return;

        addToCart({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: variant?.priceOverride ?? product.sellingPrice,
          qty: 1,
          image: product.thumbnail,
          variantId: variant?.id,
          size: variant?.size ?? (size || null),
          color: variant?.color ?? colour,
        });
        setAdded(true);
      }}
    >
      {colour ? (
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <span
            className="size-4 rounded-full border border-black/10"
            style={{ background: swatch(colour) }}
          />
          {colour}
        </p>
      ) : null}

      {needsSize ? (
        <fieldset>
          <legend className="text-xs font-semibold tracking-wide uppercase">
            Size
          </legend>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
            {sizeOptions.map((option) => {
              const available = offeredSizes.some((item) => same(item, option));
              const selected = same(size, option);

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
                    onChange={() => setSize(option)}
                    className="sr-only"
                  />
                  <span>{option}</span>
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
          {offeredSizes.length > 1 && !size ? (
            <p className="mt-2 text-xs text-ink-muted">Select a size</p>
          ) : null}
        </fieldset>
      ) : null}

      <button
        type="submit"
        disabled={!canAdd}
        className="h-12 bg-ink text-xs font-semibold tracking-[0.18em] text-white uppercase disabled:cursor-not-allowed disabled:opacity-40"
      >
        {added ? 'Added to bag' : 'Add to bag'}
      </button>
    </form>
  );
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

  return matches.find((row) => row.stockQty > 0) ?? matches[0];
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
  };
  return map[key] ?? '#c4956b';
}
