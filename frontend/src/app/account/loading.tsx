import { LoadingAnnouncement, Skeleton } from '@/components/skeleton';

/** Covers every account route: orders, addresses, wishlist, notifications. */
export default function Loading() {
  return (
    <section className="border border-border-subtle bg-white p-5 sm:p-8">
      <LoadingAnnouncement label="Loading your account" />
      <Skeleton className="h-3 w-20" />
      <Skeleton className="mt-3 h-9 w-56" />
      <Skeleton className="mt-3 h-4 w-72" />
      <div className="mt-8 flex flex-col gap-4">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-28 w-full" />
        ))}
      </div>
    </section>
  );
}
