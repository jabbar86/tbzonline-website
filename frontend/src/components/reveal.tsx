'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

/**
 * Fades its children up the first time they scroll into view.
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

    // Anything already on screen (or a browser without the API) shows at once
    // rather than waiting for a scroll that may never come.
    if (typeof IntersectionObserver === 'undefined') {
      node.dataset.shown = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.shown = 'true';
            observer.unobserve(entry.target);
          }
        }
      },
      // Starts slightly before the element reaches the fold, so it has
      // finished arriving by the time it is properly in view.
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );

    observer.observe(node);

    return () => observer.disconnect();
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
