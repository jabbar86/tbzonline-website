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
  // The other photos wait until the first has painted, so on a phone they
  // do not compete with it for the connection; each then loads one step
  // ahead of being shown.
  const [firstLoaded, setFirstLoaded] = useState(false);
  // Furthest photo shown so far; photos stay once loaded, so looping back
  // still cross-fades.
  const [furthest, setFurthest] = useState(0);
  const show = (at: number) => {
    setIndex(at);
    setFurthest((current) => Math.max(current, at));
  };
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setIndex((current) => {
          const next = (current + 1) % count;
          setFurthest((reached) => Math.max(reached, next));
          return next;
        });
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
      {slides.map((slide, at) =>
        at === 0 || (firstLoaded && at <= furthest + 1) ? (
          <Photo
            key={slide.url}
            src={slide.url}
            alt={at === index ? alt : ''}
            aria-hidden={at !== index}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            // The first photo is the one that paints first; the rest can wait.
            loading={at === 0 ? 'eager' : 'lazy'}
            fetchPriority={at === 0 ? 'high' : 'auto'}
            onLoad={at === 0 ? () => setFirstLoaded(true) : undefined}
            className={`object-cover transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${
              at === index ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ objectPosition: slide.position }}
          />
        ) : null,
      )}

      {count > 1 ? (
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1">
          {slides.map((slide, at) => (
            // The dot is small; the button around it is finger-sized.
            <button
              key={slide.url}
              type="button"
              onClick={() => show(at)}
              aria-label={`Show photo ${at + 1} of ${count}`}
              aria-current={at === index}
              className="group flex h-6 min-w-6 items-center justify-center"
            >
              <span
                className={`h-1.5 rounded-full shadow transition-all ${
                  at === index
                    ? 'w-6 bg-white'
                    : 'w-1.5 bg-white/60 group-hover:bg-white/90'
                }`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
