import { Star } from 'lucide-react';

/** Read-only rating. Shared so every star on the site is the same star. */
export function Stars({
  rating,
  className = 'size-3.5',
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span
      className="inline-flex gap-0.5 align-middle"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden
          className={`${className} ${
            value <= rating
              ? 'fill-accent text-accent'
              : 'fill-transparent text-border-subtle'
          }`}
        />
      ))}
    </span>
  );
}
