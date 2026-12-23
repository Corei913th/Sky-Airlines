import { Skeleton } from '@/components/ui/skeleton';

export function PageLoading() {
  return (
    <div aria-busy="true" className="mx-auto max-w-5xl space-y-4 px-4 py-8 sm:px-6">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
