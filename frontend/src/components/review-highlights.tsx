import Link from 'next/link';
import { Reveal } from '@/components/reveal';
import { Stars } from '@/components/stars';
import type { ReviewHighlight, ReviewSummary } from '@/lib/types';

/**
 * Real published reviews, in place of the single hand-written testimonial that
 * used to sit here. Renders nothing when there are none: an empty section is
 * honest, an invented quote is not.
 */
export function ReviewHighlights({
  reviews,
  summary,
}: {
  reviews: ReviewHighlight[];
  /** All published reviews; the cards are only those with a comment. */
  summary?: ReviewSummary;
}) {
  if (reviews.length === 0) {
    return null;
  }

  const count = summary?.count || reviews.length;
  const average = summary?.count
    ? summary.average
    : reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  return (
    <section className="bg-surface-warm px-4 py-12 sm:px-5 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="font-display text-2xl sm:text-3xl">
            Loved by our customers
          </h2>
          <div className="mt-3 flex items-center justify-center gap-2 text-sm text-ink-muted">
            <Stars rating={Math.round(average)} />
            <span>
              {average.toFixed(1)} from {count}{' '}
              {count === 1 ? 'review' : 'reviews'}
            </span>
          </div>
        </div>

        <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review, index) => (
            <li key={review.id}>
              <Reveal delay={Math.min(index, 3) * 70}>
                <figure className="flex h-full flex-col gap-3 border border-border-subtle bg-canvas p-5">
                  <Stars rating={review.rating} />
                  <blockquote className="flex-1 text-sm leading-relaxed text-ink-soft">
                    &ldquo;{review.body}&rdquo;
                  </blockquote>
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="text-xs tracking-[0.16em] text-accent-ink uppercase">
                      {review.customerName}
                    </span>
                    <Link
                      href={`/product/${review.productSlug}`}
                      className="text-xs text-ink-muted hover:text-ink hover:underline"
                    >
                      on {review.productName}
                    </Link>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
