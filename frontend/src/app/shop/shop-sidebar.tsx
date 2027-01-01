'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { inList, shopHref, toggleHref } from './shop-query';

export function CategorySelect({
  categories,
}: {
  categories: { slug: string; name: string; count: number }[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const selected = params.get('featured')
    ? 'featured'
    : params.get('sale')
      ? 'sale'
      : (params.get('category') ?? '');

  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold tracking-[0.14em] uppercase">
        Product categories
      </span>
      <select
        value={selected}
        className="h-11 border border-border-subtle bg-white px-3 text-sm"
        onChange={(event) => {
          const value = event.target.value;
          router.push(
            shopHref(params, {
              category: value && value !== 'featured' && value !== 'sale' ? value : null,
              featured: value === 'featured' ? 'true' : null,
              sale: value === 'sale' ? 'true' : null,
            }),
          );
        }}
      >
        <option value="">Select a category</option>
        <option value="featured">Best sellers</option>
        <option value="sale">Sale</option>
        {categories.map((category) => (
          <option key={category.slug} value={category.slug}>
            {category.name}
            {category.count ? ` (${category.count})` : ''}
          </option>
        ))}
      </select>
    </label>
  );
}

export const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
export const STANDARD_COLORS = [
  'Black',
  'Ivory',
  'Gold',
  'Rose',
  'Teal',
  'White',
  'Navy',
  'Maroon',
  'Beige',
  'Olive',
];

/** Colours listed before "Show all". */
const COLORS_SHOWN = 8;

export function ColorFilter({
  colors,
}: {
  colors: { name: string; count: number }[];
}) {
  const params = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const merged = mergeFacets(STANDARD_COLORS, colors);
  // Colours with products first, so the short list is never a row of zeros.
  const options = [
    ...merged.filter((color) => color.count > 0),
    ...merged.filter((color) => color.count === 0),
  ];
  // A ticked colour always stays in view, or it could not be unticked.
  const visible = expanded
    ? options
    : options.filter(
        (color, index) =>
          index < COLORS_SHOWN || inList(params, 'color', color.name),
      );

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.14em] uppercase">
        Filter by colour
      </p>
      <ul id="colour-options" className="mt-4">
        {visible.map((color) => {
          const active = inList(params, 'color', color.name);
          return (
            <li key={color.name}>
              <Link
                rel="nofollow"
                href={toggleHref(params, 'color', color.name)}
                aria-pressed={active}
                className={`flex items-center justify-between gap-3 py-2 text-sm ${
                  active ? 'font-semibold text-ink' : 'text-ink-soft hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className={`flex size-4 items-center justify-center border text-[10px] leading-none ${
                      active ? 'border-ink bg-ink text-white' : 'border-border-subtle'
                    }`}
                  >
                    {active ? '✓' : ''}
                  </span>
                  <span
                    className="size-3.5 rounded-full border border-border-subtle"
                    style={{ background: swatch(color.name) }}
                  />
                  {color.name}
                </span>
                <span className="flex size-6 items-center justify-center rounded-full bg-surface-warm text-[11px] text-ink-muted">
                  {color.count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {options.length > COLORS_SHOWN ? (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls="colour-options"
          className="mt-2 text-sm font-semibold text-ink underline underline-offset-4"
        >
          {expanded ? 'Show fewer' : `Show all ${options.length} colours`}
        </button>
      ) : null}
    </div>
  );
}

export function SizeFilter({
  sizes,
}: {
  sizes: { name: string; count: number }[];
}) {
  const params = useSearchParams();
  const options = mergeFacets(STANDARD_SIZES, sizes);

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.14em] uppercase">
        Filter by size
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {options.map((size) => {
          const active = inList(params, 'size', size.name);
          return (
            <li key={size.name}>
              <Link
                rel="nofollow"
                href={toggleHref(params, 'size', size.name)}
                aria-pressed={active}
                className={`inline-flex min-w-11 items-center justify-center gap-1.5 border px-2.5 py-1.5 text-xs ${
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-border-subtle text-ink-soft hover:border-ink hover:text-ink'
                }`}
              >
                {size.name}
                <span className={active ? 'text-white/70' : 'text-ink-muted'}>
                  {size.count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function mergeFacets(
  standard: string[],
  catalog: { name: string; count: number }[],
) {
  const byName = new Map(
    catalog.map((item) => [item.name.toLowerCase(), item]),
  );
  const listed = standard.map((name) => ({
    name: byName.get(name.toLowerCase())?.name ?? name,
    count: byName.get(name.toLowerCase())?.count ?? 0,
  }));
  const extras = catalog.filter(
    (item) => !standard.some((name) => name.toLowerCase() === item.name.toLowerCase()),
  );
  return [...listed, ...extras];
}

export function swatch(name: string): string {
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
