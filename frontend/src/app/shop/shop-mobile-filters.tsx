'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowUpDown,
  IndianRupee,
  LayoutGrid,
  Palette,
  Ruler,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import {
  STANDARD_COLORS,
  STANDARD_SIZES,
  mergeFacets,
  swatch,
} from './shop-sidebar';
import { PriceFilter } from './shop-price-filter';
import {
  inList,
  listParam,
  priceLabel,
  shopHref,
  toggleHref,
} from './shop-query';

type Facet = { name: string; count: number };
type Category = { slug: string; name: string; count: number };
type Sheet = 'sort' | 'category' | 'price' | 'size' | 'colour' | 'filters' | null;

const SORTS = [
  { value: 'latest', label: 'Latest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
];

/**
 * Phone and tablet filters, the way shopping apps do them: the products come
 * first, and a bar fixed to the bottom opens a sheet for sorting, category,
 * size and colour. Picking an option applies it at once. On a computer the
 * sidebar does this instead.
 */
export function ShopMobileFilters({
  categories,
  colors,
  sizes,
}: {
  categories: Category[];
  colors: Facet[];
  sizes: Facet[];
}) {
  const params = useSearchParams();
  // Sort and Category are single choices: remembered with the filters they
  // were opened on, so following one of their links closes them. Price,
  // Size, Colour and Filters take several choices, so they stay open until closed.
  const query = params.toString();
  const [opened, setOpened] = useState<{ sheet: Sheet; query: string } | null>(
    null,
  );
  const multi = (sheet: Sheet) =>
    sheet === 'price' || sheet === 'size' || sheet === 'colour' || sheet === 'filters';
  const open =
    opened && (multi(opened.sheet) || opened.query === query)
      ? opened.sheet
      : null;
  const setOpen = (sheet: Sheet) =>
    setOpened(sheet ? { sheet, query } : null);

  const category = params.get('featured')
    ? 'featured'
    : params.get('sale')
      ? 'sale'
      : (params.get('category') ?? '');
  const size = listParam(params, 'size').length > 0;
  const colour = listParam(params, 'color').length > 0;
  const price = priceLabel(params) !== null;
  const sort = params.get('sort') ?? 'latest';

  const colourOptions = mergeFacets(STANDARD_COLORS, colors);
  const sizeOptions = mergeFacets(STANDARD_SIZES, sizes);

  const categoryList = (
    <OptionList>
      <Option href={shopHref(params, { category: null, featured: null, sale: null })} active={!category}>
        All products
      </Option>
      <Option href={shopHref(params, { featured: 'true', category: null, sale: null })} active={category === 'featured'}>
        Best sellers
      </Option>
      <Option href={shopHref(params, { sale: 'true', category: null, featured: null })} active={category === 'sale'}>
        Sale
      </Option>
      {categories.map((item) => (
        <Option
          key={item.slug}
          href={shopHref(params, { category: item.slug, featured: null, sale: null })}
          active={category === item.slug}
          count={item.count}
        >
          {item.name}
        </Option>
      ))}
    </OptionList>
  );

  const sizeGrid = (
    <ul className="flex flex-wrap gap-2">
      {sizeOptions.map((item) => {
        const active = inList(params, 'size', item.name);
        return (
          <li key={item.name}>
            <Link
              rel="nofollow"
              href={toggleHref(params, 'size', item.name)}
              scroll={false}
              aria-pressed={active}
              aria-disabled={!active && item.count === 0}
              className={`inline-flex min-h-11 min-w-14 items-center justify-center gap-1.5 border px-3 text-sm ${
                active
                  ? 'border-ink bg-ink text-white'
                  : item.count === 0
                    ? 'pointer-events-none border-border-subtle text-ink-muted/50'
                    : 'border-border-subtle text-ink'
              }`}
            >
              {item.name}
              <span className={active ? 'text-white/70' : 'text-ink-muted'}>
                {item.count}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const colourList = (
    <OptionList>
      {colourOptions.map((item) => {
        const active = inList(params, 'color', item.name);
        return (
          <Option
            key={item.name}
            href={toggleHref(params, 'color', item.name)}
            multi
            active={active}
            count={item.count}
            disabled={!active && item.count === 0}
            leading={
              <span
                className="size-5 rounded-full border border-border-subtle"
                style={{ background: swatch(item.name) }}
              />
            }
          >
            {item.name}
          </Option>
        );
      })}
    </OptionList>
  );

  const anyFilter = Boolean(category || price || size || colour);

  return (
    <>
      <nav
        aria-label="Sort and filter"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-white/95 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-6">
          <BarButton icon={<ArrowUpDown />} label="Sort" active={sort !== 'latest'} onClick={() => setOpen('sort')} />
          <BarButton icon={<LayoutGrid />} label="Category" active={Boolean(category)} onClick={() => setOpen('category')} />
          <BarButton icon={<IndianRupee />} label="Price" active={price} onClick={() => setOpen('price')} />
          <BarButton icon={<Ruler />} label="Size" active={size} onClick={() => setOpen('size')} />
          <BarButton icon={<Palette />} label="Colour" active={colour} onClick={() => setOpen('colour')} />
          <BarButton icon={<SlidersHorizontal />} label="Filters" active={anyFilter} onClick={() => setOpen('filters')} />
        </div>
      </nav>

      <BottomSheet title="Sort by" open={open === 'sort'} onClose={() => setOpen(null)}>
        <OptionList>
          {SORTS.map((item) => (
            <Option
              key={item.value}
              href={shopHref(params, { sort: item.value === 'latest' ? null : item.value })}
              active={sort === item.value}
            >
              {item.label}
            </Option>
          ))}
        </OptionList>
      </BottomSheet>

      <BottomSheet title="Category" open={open === 'category'} onClose={() => setOpen(null)}>
        {categoryList}
      </BottomSheet>

      <BottomSheet
        title="Price"
        open={open === 'price'}
        onClose={() => setOpen(null)}
        footer={
          <button
              type="button"
              onClick={() => setOpen(null)}
              className="flex h-12 w-full items-center justify-center bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Show results
            </button>
        }
      >
        <PriceFilter />
      </BottomSheet>

      <BottomSheet
        title="Size"
        open={open === 'size'}
        onClose={() => setOpen(null)}
        footer={
          <button
              type="button"
              onClick={() => setOpen(null)}
              className="flex h-12 w-full items-center justify-center bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Show results
            </button>
        }
      >
        {sizeGrid}
      </BottomSheet>

      <BottomSheet
        title="Colour"
        open={open === 'colour'}
        onClose={() => setOpen(null)}
        footer={
          <button
              type="button"
              onClick={() => setOpen(null)}
              className="flex h-12 w-full items-center justify-center bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Show results
            </button>
        }
      >
        {colourList}
      </BottomSheet>

      <BottomSheet
        title="Filters"
        open={open === 'filters'}
        onClose={() => setOpen(null)}
        footer={
          <div className="grid grid-cols-2 gap-3">
            <Link
              rel="nofollow"
              href={shopHref(params, {
                category: null,
                featured: null,
                sale: null,
                minPrice: null,
                maxPrice: null,
                size: null,
                color: null,
              })}
              scroll={false}
              aria-disabled={!anyFilter}
              className={`flex h-12 items-center justify-center border border-ink text-xs font-semibold tracking-[0.16em] uppercase ${
                anyFilter ? '' : 'pointer-events-none opacity-40'
              }`}
            >
              Clear all
            </Link>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="flex h-12 w-full items-center justify-center bg-ink text-xs font-semibold tracking-[0.16em] text-white uppercase"
            >
              Show results
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          <section>
            <h3 className="mb-2 text-xs font-semibold tracking-[0.14em] uppercase">
              Category
            </h3>
            {categoryList}
          </section>
          <section>
            <h3 className="mb-3 text-xs font-semibold tracking-[0.14em] uppercase">
              Price
            </h3>
            <PriceFilter />
          </section>
          <section>
            <h3 className="mb-3 text-xs font-semibold tracking-[0.14em] uppercase">
              Size
            </h3>
            {sizeGrid}
          </section>
          <section>
            <h3 className="mb-2 text-xs font-semibold tracking-[0.14em] uppercase">
              Colour
            </h3>
            {colourList}
          </section>
        </div>
      </BottomSheet>
    </>
  );
}

/** What is applied, as removable chips above the products. */
export function ActiveFilterChips({
  categories,
}: {
  categories: Category[];
}) {
  const params = useSearchParams();
  const chips: { label: string; href: string }[] = [];

  const category = params.get('category');
  if (category) {
    chips.push({
      label: categories.find((item) => item.slug === category)?.name ?? category,
      href: shopHref(params, { category: null }),
    });
  }
  if (params.get('featured')) {
    chips.push({ label: 'Best sellers', href: shopHref(params, { featured: null }) });
  }
  if (params.get('sale')) {
    chips.push({ label: 'Sale', href: shopHref(params, { sale: null }) });
  }
  const price = priceLabel(params);
  if (price) {
    chips.push({
      label: price,
      href: shopHref(params, { minPrice: null, maxPrice: null }),
    });
  }
  for (const size of listParam(params, 'size')) {
    chips.push({ label: `Size ${size}`, href: toggleHref(params, 'size', size) });
  }
  for (const colour of listParam(params, 'color')) {
    chips.push({ label: colour, href: toggleHref(params, 'color', colour) });
  }

  if (chips.length === 0) return null;

  return (
    <ul className="mt-4 flex flex-wrap gap-2 lg:hidden">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link
            rel="nofollow"
            href={chip.href}
            aria-label={`Remove ${chip.label}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3 text-xs text-ink"
          >
            {chip.label}
            <X className="size-3.5 text-ink-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function BarButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-col items-center gap-1 py-2.5 text-[11px] text-ink [&_svg]:size-5 [&_svg]:stroke-[1.5]"
    >
      <span className="relative">
        {icon}
        {active ? (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-1 size-2 rounded-full bg-accent-ink"
          />
        ) : null}
      </span>
      {label}
      {active ? <span className="sr-only">(active)</span> : null}
    </button>
  );
}

function BottomSheet({
  title,
  open,
  onClose,
  footer,
  children,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-40 lg:hidden ${open ? '' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        inert={!open}
        className={`absolute inset-x-0 bottom-0 flex max-h-[80vh] flex-col rounded-t-2xl bg-white transition-transform duration-300 ease-out motion-reduce:transition-none ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border-subtle" aria-hidden />
        <header className="flex items-center justify-between border-b border-border-subtle px-5 py-3">
          <h2 className="font-display text-xl">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title.toLowerCase()}`}
            className="flex size-9 items-center justify-center text-ink-soft"
          >
            <X className="size-5" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-4">
          {children}
          {/* Fades the last visible row while there is more below; at the
              end it sits under the content and covers nothing. */}
          <div
            aria-hidden
            className="pointer-events-none sticky bottom-0 h-10 bg-gradient-to-t from-white to-transparent"
          />
        </div>
        {footer ? (
          <div className="border-t border-border-subtle px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        ) : (
          <div className="pb-[env(safe-area-inset-bottom,0px)]" />
        )}
      </div>
    </div>
  );
}

function OptionList({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col">{children}</ul>;
}

function Option({
  href,
  active,
  count,
  disabled,
  leading,
  multi = false,
  children,
}: {
  href: string;
  active: boolean;
  count?: number;
  disabled?: boolean;
  leading?: ReactNode;
  /** A tick box (several allowed) rather than a radio. */
  multi?: boolean;
  children: ReactNode;
}) {
  return (
    <li>
      <Link
        rel="nofollow"
        href={href}
        // Ticking several in a row should not jump the page to the top.
        scroll={!multi}
        aria-current={!multi && active ? 'true' : undefined}
        aria-pressed={multi ? active : undefined}
        aria-disabled={disabled}
        className={`flex min-h-12 items-center justify-between gap-3 border-b border-border-subtle text-sm last:border-b-0 ${
          disabled ? 'pointer-events-none text-ink-muted/50' : active ? 'font-semibold text-ink' : 'text-ink-soft'
        }`}
      >
        <span className="flex items-center gap-3">
          {leading}
          {children}
        </span>
        <span className="flex items-center gap-3">
          {count !== undefined ? (
            <span className="text-xs text-ink-muted">{count}</span>
          ) : null}
          <span
            aria-hidden
            className={`flex size-5 items-center justify-center border text-[11px] leading-none text-white ${
              multi ? 'rounded' : 'rounded-full'
            } ${active ? 'border-ink bg-ink' : 'border-border-subtle'}`}
          >
            {active ? (
              multi ? '✓' : <span className="size-2 rounded-full bg-white" />
            ) : null}
          </span>
        </span>
      </Link>
    </li>
  );
}
