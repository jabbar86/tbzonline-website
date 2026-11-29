import { LoadingAnnouncement, Skeleton } from '@/components/skeleton';

/**
 * Fallback for any route without a closer skeleton of its own. Every
 * skeleton is at least a screen tall (min-h-svh), so the footer starts below
 * the fold and does not jump down when the page arrives.
 */
export default function Loading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-5 sm:py-16 min-h-svh">
      <LoadingAnnouncement label="Loading" />
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-4 h-4 w-full max-w-md" />
      <Skeleton className="mt-2 h-4 w-full max-w-sm" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    </main>
  );
}
