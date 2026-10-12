'use client';

import { useEffect, useState } from 'react';
import { Photo } from '@/components/photo';

export type HeroSlide = { url: string; position: string };

/** How long each photo stays before the next one fades in. */
const SLIDE_MS = 5000;

/**
 * The homepage's large photo, or a slow cross-fade between up to four of
 * them. Each photo keeps the admin's focus point in view whatever shape the
 * screen crops it to. It stays still for visitors who ask for reduced
 * motion, while the tab is hidden, and while the pointer rests on it.
 */
export function HeroSlideshow({
  slides,
  alt,
}: {
  slides: HeroSlide[];
  alt: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setIndex((current) => (current + 1) % count);
      }
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  return (
    <div
      className="absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, at) => (
        <Photo
          key={slide.url}
          src={slide.url}
          alt={at === index ? alt : ''}
          aria-hidden={at !== index}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          // The first photo is the one that paints first; the rest can wait.
          priority={at === 0}
          className={`object-cover transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${
            at === index ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ objectPosition: slide.position }}
        />
      ))}

      {count > 1 ? (
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
          {slides.map((slide, at) => (
            <button
              key={slide.url}
              type="button"
              onClick={() => setIndex(at)}
              aria-label={`Show photo ${at + 1} of ${count}`}
              aria-current={at === index}
              className={`h-1.5 rounded-full shadow transition-all ${
                at === index ? 'w-6 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/90'
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
