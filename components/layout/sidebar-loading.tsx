import { Skeleton } from '@/components/ui/skeleton';

export function SidebarLoadingSkeleton() {
  return (
    <div className="h-full bg-white p-4 space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center space-x-3">
        <Skeleton className="h-8 w-8" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>

      {/* Navigation items skeleton */}
      <div className="space-y-2">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex items-center space-x-3 px-3 py-2">
            <Skeleton className="h-5 w-5" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>

      {/* Footer skeleton */}
      <div className="border-t border-gray-200 p-4 mt-auto">
        <div className="flex items-center space-x-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
} 