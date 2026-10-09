import { formatCurrency } from '@/lib/format';

/**
 * Selling price, with the compare-at price struck through and the saving as
 * a percentage, but only when the compare-at price is actually higher; an
 * equal or lower one would advertise a discount that is not there.
 */
export function Price({
  selling,
  compareAt,
  size = 'sm',
}: {
  selling: string | number;
  compareAt?: string | number | null;
  size?: 'sm' | 'lg';
}) {
  const now = Number(selling);
  const was = Number(compareAt);
  const onSale = Number.isFinite(was) && was > now && now > 0;
  const percent = onSale ? Math.round(((was - now) / was) * 100) : 0;
  const large = size === 'lg';

  return (
    <p
      className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${
        large ? 'text-xl' : 'text-sm'
      }`}
    >
      <span className={onSale ? 'font-semibold text-ink' : 'text-ink-soft'}>
        {formatCurrency(now)}
      </span>
      {onSale ? (
        <>
          <span
            className={`text-ink-muted line-through ${large ? 'text-base' : 'text-xs'}`}
          >
            {formatCurrency(was)}
          </span>
          {percent > 0 ? (
            <span
              className={`font-semibold tracking-wide text-accent-ink uppercase ${
                large ? 'text-sm' : 'text-[11px]'
              }`}
            >
              {percent}% off
            </span>
          ) : null}
        </>
      ) : null}
    </p>
  );
}
