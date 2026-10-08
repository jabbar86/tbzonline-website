'use client';

import { useState } from 'react';

/** Longer than this gets clamped behind "Read more". */
const LONG = 450;

/**
 * Keeps the line breaks the admin typed, which a plain paragraph collapses
 * into one wall of text, and clamps long descriptions so the size picker and
 * Add to bag stay near the top.
 */
export function ProductDescription({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG;

  return (
    <div className="flex flex-col gap-2">
      <p
        className={`text-sm leading-relaxed whitespace-pre-line text-ink-muted ${
          long && !open ? 'line-clamp-6' : ''
        }`}
      >
        {text.trim()}
      </p>
      {long ? (
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="w-fit text-xs font-semibold tracking-[0.16em] text-accent-ink uppercase"
        >
          {open ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </div>
  );
}
