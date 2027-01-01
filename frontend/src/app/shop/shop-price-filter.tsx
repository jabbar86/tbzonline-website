'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { priceLabel, priceParam, shopHref } from './shop-query';

/** Split so each holds a fair share of the shop (pieces run ₹950–₹1,799). */
const PRESETS: { min: string | null; max: string | null }[] = [
  { min: null, max: '1200' },
  { min: '1200', max: '1400' },
  { min: '1400', max: '1600' },
  { min: '1600', max: null },
];

/**
 * Price choices: ready-made ranges, or the shopper's own lowest and highest
 * amount. Used by the sidebar and by the phone sheets.
 */
export function PriceFilter() {
  const router = useRouter();
  const params = useSearchParams();
  const min = priceParam(params, 'minPrice');
  const max = priceParam(params, 'maxPrice');

  function apply(form: HTMLFormElement) {
    const data = new FormData(form);
    const read = (key: string) => {
      const digits = String(data.get(key) ?? '').replace(/\D/g, '').slice(0, 7);
      return Number(digits) > 0 ? String(Number(digits)) : null;
    };
    let low = read('minPrice');
    let high = read('maxPrice');
    // Typed the wrong way round: what was meant is still clear.
    if (low && high && Number(low) > Number(high)) [low, high] = [high, low];
    if (low === min && high === max) return;
    router.push(shopHref(params, { minPrice: low, maxPrice: high }), {
      scroll: false,
    });
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => {
          const active = preset.min === min && preset.max === max;
          const range = { minPrice: preset.min, maxPrice: preset.max };
          return (
            <li key={`${preset.min}-${preset.max}`}>
              <Link
                rel="nofollow"
                // Tapping the chosen range again takes it off.
                href={shopHref(
                  params,
                  active ? { minPrice: null, maxPrice: null } : range,
                )}
                scroll={false}
                aria-pressed={active}
                className={`inline-flex min-h-11 items-center border px-3 text-sm lg:min-h-0 lg:px-2.5 lg:py-1.5 lg:text-xs ${
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-border-subtle text-ink-soft hover:border-ink hover:text-ink'
                }`}
              >
                {priceLabel(new URLSearchParams(
                  Object.entries(range).flatMap(([key, value]) =>
                    value ? [[key, value]] : [],
                  ),
                ))}
              </Link>
            </li>
          );
        })}
      </ul>

      <form
        // Starts afresh when the range changes elsewhere (a preset, Clear all).
        key={`${min}-${max}`}
        className="mt-3 flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          apply(event.currentTarget);
        }}
        // Leaving the boxes applies them too, so "Show results" on a phone
        // never drops an amount that was typed but not applied.
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            apply(event.currentTarget);
          }
        }}
      >
        <PriceInput name="minPrice" label="Lowest price" placeholder="Min" value={min} />
        <span aria-hidden className="text-ink-muted">
          –
        </span>
        <PriceInput name="maxPrice" label="Highest price" placeholder="Max" value={max} />
        <button
          type="submit"
          className="h-11 shrink-0 border border-ink px-3 text-xs font-semibold text-ink hover:bg-ink hover:text-white lg:h-9"
        >
          Apply
        </button>
      </form>
    </div>
  );
}

function PriceInput({
  name,
  label,
  placeholder,
  value,
}: {
  name: string;
  label: string;
  placeholder: string;
  value: string | null;
}) {
  return (
    <label className="flex h-11 min-w-0 flex-1 items-center gap-1 border border-border-subtle bg-white px-2 focus-within:border-ink lg:h-9">
      <span className="sr-only">{label}</span>
      <span aria-hidden className="text-sm text-ink-muted">
        ₹
      </span>
      {/* 16px on phones: anything smaller makes iOS zoom in on focus. */}
      <input
        name={name}
        defaultValue={value ?? ''}
        placeholder={placeholder}
        inputMode="numeric"
        autoComplete="off"
        maxLength={9}
        className="w-full min-w-0 bg-transparent text-base outline-none lg:text-sm"
      />
    </label>
  );
}
