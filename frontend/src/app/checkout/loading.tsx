import { LoadingAnnouncement, Skeleton } from '@/components/skeleton';

export default function Loading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-5 sm:py-12 min-h-svh">
      <LoadingAnnouncement label="Loading checkout" />
      <Skeleton className="mb-8 h-10 w-48" />
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    </main>
  );
}
