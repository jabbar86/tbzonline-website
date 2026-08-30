'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * A thin bar across the top while a navigation is in flight.
 *
 * `loading.tsx` covers routes that have one, but it only appears once the
 * boundary renders — this fires the moment a link is clicked, which is what
 * tells someone on a slow connection that the click registered at all.
 *
 * There is no router-events API in the App Router, so navigation start is
 * taken from the click and the end from the pathname actually changing.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [from, setFrom] = useState<string | null>(null);

  // Adjusting state during render rather than in an effect: the navigation we
  // were tracking has landed, so there is nothing to wait for.
  if (from !== null && from !== pathname) {
    setFrom(null);
  }

  useEffect(() => {
    function onClick(event: MouseEvent) {
      // Leave modified clicks alone — they open tabs rather than navigate.
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest('a');

      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) {
        return;
      }

      const href = anchor.getAttribute('href');

      if (!href || href.startsWith('#')) {
        return;
      }

      const url = new URL(anchor.href, window.location.href);

      // Off-site links leave the app; same-URL clicks navigate nowhere.
      if (
        url.origin !== window.location.origin ||
        (url.pathname === window.location.pathname &&
          url.search === window.location.search)
      ) {
        return;
      }

      setFrom(window.location.pathname);
    }

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  if (from === null) {
    return null;
  }

  return <div className="route-progress" role="presentation" />;
}
