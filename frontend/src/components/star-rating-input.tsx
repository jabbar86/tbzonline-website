'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';

/** What each score means, the way Amazon and Flipkart label them. */
const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/**
 * Clickable star rating.
 *
 * Built on real radio inputs rather than buttons plus hidden state: the group
 * is then keyboard-navigable with arrow keys, announces itself to screen
 * readers, and submits with the form on its own. The stars are the labels, so
 * a pointer and a keyboard drive the same control.
 */
export function StarRatingInput({
  name = 'rating',
  defaultValue = 0,
  large = false,
}: {
  name?: string;
  defaultValue?: number;
  large?: boolean;
}) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState(0);

  // Hovering previews without committing, so the stars track the pointer.
  const shown = hover || value;

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="text-sm">Your rating</legend>
      <div className="flex items-center gap-2" onMouseLeave={() => setHover(0)}>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((score) => (
            <label
              key={score}
              onMouseEnter={() => setHover(score)}
              className="cursor-pointer p-0.5"
            >
              <input
                type="radio"
                name={name}
                value={score}
                checked={value === score}
                onChange={() => setValue(score)}
                // One `required` marks the whole radio group required, so the
                // form cannot be submitted with no rating at all.
                required
                className="peer sr-only"
              />
              <Star
                aria-hidden
                className={`${large ? 'size-10' : 'size-7'} transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${
                  score <= shown
                    ? 'fill-accent text-accent'
                    : 'fill-transparent text-border-subtle'
                }`}
              />
              <span className="sr-only">
                {score} star{score === 1 ? '' : 's'} — {LABELS[score]}
              </span>
            </label>
          ))}
        </div>
        <span aria-hidden className="text-sm text-ink-muted">
          {shown ? LABELS[shown] : 'Tap a star'}
        </span>
      </div>
    </fieldset>
  );
}
