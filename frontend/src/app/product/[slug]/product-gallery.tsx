'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { ProductImage } from './product-image';

/** Horizontal travel, in px, that counts as a swipe rather than a tap. */
const SWIPE_PX = 40;

/**
 * Every photo of a product: the main view (with zoom), arrows and swipe to
 * move between photos, and a strip of thumbnails. The page used to show only
 * the thumbnail photo, hiding the rest of what the admin uploaded.
 */
export function ProductGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = images.length;

  if (count <= 1) {
    return <ProductImage src={images[0] ?? null} alt={alt} />;
  }

  const go = (next: number) => setIndex((next + count) % count);

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative"
        onTouchStart={(event) => {
          touchX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchX.current;
          const end = event.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null) return;
          if (end - start > SWIPE_PX) go(index - 1);
          else if (start - end > SWIPE_PX) go(index + 1);
        }}
      >
        {/* Keyed so zoom resets when the photo changes. */}
        <ProductImage
          key={images[index]}
          src={images[index]}
          alt={`${alt}, photo ${index + 1} of ${count}`}
        />

        <button
          type="button"
          aria-label="Previous photo"
          onClick={() => go(index - 1)}
          className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm"
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Next photo"
          onClick={() => go(index + 1)}
          className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm"
        >
          <ChevronRight className="size-5" />
        </button>
        <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs text-white">
          {index + 1} / {count}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {images.map((src, position) => (
          <button
            key={src}
            type="button"
            aria-label={`Show photo ${position + 1}`}
            aria-current={position === index}
            onClick={() => setIndex(position)}
            className={`aspect-[3/4] overflow-hidden border-2 bg-surface-warm ${
              position === index
                ? 'border-ink'
                : 'border-transparent opacity-70 hover:opacity-100'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
