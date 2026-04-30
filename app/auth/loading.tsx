import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export default function AuthLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header skeleton */}
        <div className="text-center">
          <Skeleton className="h-12 w-12 mx-auto mb-4 rounded-full" />
          <Skeleton className="h-8 w-48 mx-auto mb-2" />
          <Skeleton className="h-4 w-64 mx-auto" />
        </div>

        <Card>
          <CardContent className="p-6">
            {/* Tabs skeleton */}
            <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
              <Skeleton className="h-10 flex-1 rounded-md" />
              <Skeleton className="h-10 flex-1 rounded-md" />
            </div>

            {/* Form skeleton */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>

              <Skeleton className="h-10 w-full mt-6" />

              {/* Divider skeleton */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <Skeleton className="w-full h-px" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <Skeleton className="h-4 w-16 bg-white px-2" />
                </div>
              </div>

              {/* Social login skeleton */}
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 