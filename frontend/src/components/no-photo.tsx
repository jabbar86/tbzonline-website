import Image from 'next/image';

/**
 * Stand-in for a product with no photo yet: the brand mark and a short
 * note, so the page looks finished rather than empty. `compact` is for
 * small thumbnails (bag), where only the mark fits.
 */
export function NoPhoto({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-3 bg-surface-warm text-ink-muted">
      <Image
        src="/logo-mark.png"
        alt=""
        width={compact ? 32 : 72}
        height={compact ? 32 : 72}
        className={`rounded-full opacity-80 ${compact ? 'size-8' : 'size-14 sm:size-[4.5rem]'}`}
      />
      {compact ? null : (
        <span className="text-[10px] font-semibold tracking-[0.18em] uppercase">
          Photo coming soon
        </span>
      )}
    </div>
  );
}
