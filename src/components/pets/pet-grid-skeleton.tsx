import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface PetGridSkeletonProps {
  count?: number;
}

/**
 * Loading placeholder that mirrors the PetCard grid layout.
 */
export function PetGridSkeleton({ count = 6 }: PetGridSkeletonProps) {
  return (
    <div
      aria-label="Loading pet listings"
      aria-busy="true"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} className="gap-0 py-0">
          <Skeleton className="aspect-4/3 w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <div className="border-t px-4 py-3">
            <Skeleton className="h-3 w-1/3" />
          </div>
        </Card>
      ))}
    </div>
  );
}
