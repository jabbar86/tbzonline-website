import { LoadingAnnouncement, Skeleton } from '@/components/skeleton';

export default function Loading() {
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-5 sm:py-12 lg:grid-cols-2 lg:gap-12 min-h-svh">
      <LoadingAnnouncement label="Loading product" />
      <Skeleton className="aspect-[4/5] w-full rounded-lg" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-10 w-4/5" />
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="mt-2 flex gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="size-11" />
          ))}
        </div>
        <Skeleton className="mt-2 h-12 w-full" />
        <Skeleton className="h-12 w-44" />
      </div>
    </main>
  );
}
