/**
 * A placeholder block. Sized by the caller so each skeleton can mirror the
 * shape of what it stands in for, rather than being a generic spinner that
 * tells the visitor nothing about what is arriving.
 */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`block skeleton ${className}`} />;
}

/** Announces to assistive tech that a page is loading, once, politely. */
export function LoadingAnnouncement({ label }: { label: string }) {
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {label}
    </span>
  );
}
