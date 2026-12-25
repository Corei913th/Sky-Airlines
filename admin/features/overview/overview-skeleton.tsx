import { Skeleton } from '@/components/ui/skeleton';

export function OverviewSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      <Skeleton className="h-80 rounded-xl md:col-span-2 lg:row-span-2" />
      {[1, 2, 3, 4].map((tile) => (
        <Skeleton key={tile} className="h-36 rounded-xl" />
      ))}
      <Skeleton className="h-64 rounded-xl md:col-span-2" />
      <Skeleton className="h-64 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}
