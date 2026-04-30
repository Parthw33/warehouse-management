import { Skeleton } from '@/components/ui/skeleton';

export function HeaderLoadingSkeleton() {
  return (
    <header className="h-16 px-4 border-b flex items-center justify-between bg-white">
      <div className="flex items-center space-x-4">
        <Skeleton className="h-8 w-8 lg:hidden" /> {/* Menu button skeleton */}
        <Skeleton className="h-8 w-64" /> {/* Search bar skeleton */}
      </div>
      <div className="flex items-center space-x-4">
        <Skeleton className="h-8 w-8 rounded-full" /> {/* Notifications skeleton */}
        <Skeleton className="h-8 w-8 rounded-full" /> {/* Avatar skeleton */}
      </div>
    </header>
  );
} 