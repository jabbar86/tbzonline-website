'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

/**
 * Fades its children up the first time they scroll into view. They are
 * visible from the start and only hidden while waiting below the screen, so
 * a slow or failed script never leaves an empty space where products belong.
 *
 * Uses IntersectionObserver and a data attribute rather than React state: the
 * animation is a presentation detail, so it does not need to cause a render,
 * and toggling an attribute avoids a state update per item in a long grid.
 */
export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  /** Milliseconds, for staggering a row of cards. */
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;

    if (!node) {
      return;
    }

    // Anything already on screen or scrolled past (or a browser without the
    // API) stays as it is rather than blinking out and back in.
    if (
      typeof IntersectionObserver === 'undefined' ||
      node.getBoundingClientRect().top < window.innerHeight
    ) {
      return;
    }

    node.dataset.waiting = 'true';

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            delete target.dataset.waiting;
            target.dataset.shown = 'true';
            observer.unobserve(entry.target);
          }
        }
      },
      // Starts just before the element reaches the screen, so a quick scroll
      // meets products rather than an empty space.
      { rootMargin: '0px 0px 120px 0px' },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      delete node.dataset.waiting;
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { '--reveal-delay': `${delay}ms` } as React.CSSProperties : undefined}
    >
      {children}
    </div>
  );
}
