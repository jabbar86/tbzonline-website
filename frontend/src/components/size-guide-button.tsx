'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { SizeChartContent } from '@/components/size-chart-content';
import type { SizeChart } from '@/lib/types';

/**
 * Myntra-style size guide: opens beside the size picker as a panel, rather
 * than sending the shopper to another page mid-decision.
 */
export function SizeGuideButton({ chart }: { chart: SizeChart }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase hover:underline"
      >
        Size chart
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Close size chart"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative flex h-full w-full max-w-md flex-col bg-canvas shadow-xl"
          >
            <header className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
              <h2 id={titleId} className="font-display text-2xl">
                Size chart
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="flex size-10 items-center justify-center text-ink-muted hover:text-ink"
              >
                <X className="size-5" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-5 py-6">
              <SizeChartContent chart={chart} compact />
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
