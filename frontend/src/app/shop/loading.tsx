import { LoadingAnnouncement, Skeleton } from '@/components/skeleton';

export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12 min-h-svh">
      <LoadingAnnouncement label="Loading products" />
      <Skeleton className="h-9 w-40" />
      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-56">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-3">
              {/* Same 3:4 ratio as a product card, so nothing shifts on arrival. */}
              <Skeleton className="aspect-[3/4] w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
