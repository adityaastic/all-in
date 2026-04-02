import { Skeleton } from "@/components/ui/skeleton";

const ToolCardSkeleton = () => {
  return (
    <div className="flex flex-col items-center p-6 rounded-2xl bg-card border border-border">
      <Skeleton className="w-14 h-14 rounded-xl mb-4" />
      <Skeleton className="h-4 w-24 mb-2" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
};

interface ToolGridSkeletonProps {
  count?: number;
}

const ToolGridSkeleton = ({ count = 8 }: ToolGridSkeletonProps) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <ToolCardSkeleton key={index} />
      ))}
    </div>
  );
};

const PopularToolSkeleton = () => {
  return (
    <div className="flex items-center gap-4 p-5 rounded-2xl bg-card border border-border">
      <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
      <div className="flex-1">
        <Skeleton className="h-4 w-32 mb-2" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="w-5 h-5 rounded" />
    </div>
  );
};

interface PopularToolsSkeletonProps {
  count?: number;
}

const PopularToolsGridSkeleton = ({ count = 8 }: PopularToolsSkeletonProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <PopularToolSkeleton key={index} />
      ))}
    </div>
  );
};

export { ToolCardSkeleton, ToolGridSkeleton, PopularToolSkeleton, PopularToolsGridSkeleton };
