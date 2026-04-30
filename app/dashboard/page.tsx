'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardStats } from '@/components/dashboard/dashboard-stats';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { InventoryChart } from '@/components/dashboard/inventory-chart';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { LowStockAlerts } from '@/components/dashboard/low-stock-alerts';
import FloorChamberDetails from '@/components/dashboard/FloorChamberDetails';

import { useSession } from 'next-auth/react';
import { Suspense, useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, hasDashboardAccess, formatRole } from '@/lib/utils';
import English from '../utils/language/English';
import Hindi from '../utils/language/Hindi';
import Marathi from '../utils/language/Marathi';
import AccessDenied from './access-denied';
import { Warehouses } from '@/types/warehouse';

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-500">
      {/* Header skeleton */}
      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <Skeleton className="h-8 w-32 sm:h-9" />
        <Skeleton className="h-4 w-full sm:h-5 sm:w-80 lg:w-96" />
      </div>

      {/* Stats grid skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-3 sm:space-y-4">
                <Skeleton className="h-4 w-20 sm:w-24" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-16 sm:h-8 sm:w-20" />
                  <Skeleton className="h-6 w-6 rounded-full sm:h-8 sm:w-8" />
                </div>
                <Skeleton className="h-3 w-12 sm:h-4 sm:w-16" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main content grid skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[...Array(2)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <Skeleton className="h-5 w-32 sm:h-6 sm:w-40" />
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <Skeleton className="h-64 w-full sm:h-80 lg:h-64 xl:h-80" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Secondary content grid skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[...Array(2)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <Skeleton className="h-5 w-28 sm:h-6 sm:w-36" />
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <Skeleton className="h-80 w-full sm:h-96 lg:h-80 xl:h-96" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Component loading skeleton
function ComponentSkeleton({ height = 'h-80' }: { height?: string }) {
  return (
    <Card className="animate-pulse">
      <CardHeader className="pb-2">
        <Skeleton className="h-5 w-32 sm:h-6 sm:w-40" />
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <div className={cn('w-full bg-gray-200 rounded-lg', height)} />
      </CardContent>
    </Card>
  );
}

// Error boundary component
function ErrorCard({ title, message }: { title: string; message: string }) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="text-red-800">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-red-600 text-sm">{message}</p>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations =
    preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;
  const [isSessionLoading, setIsSessionLoading] = useState(true);
  const [warehouses, setWarehouses] = useState<Warehouses[]>([]);

  // Handle session loading state with a delay for credential logins
  useEffect(() => {
    if (status === 'loading') {
      setIsSessionLoading(true);
    } else {
      // Add a small delay to ensure session is properly synchronized
      const timer = setTimeout(() => {
        setIsSessionLoading(false);
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [status]);

  // Show loading state during initial load or session synchronization
  if (status === 'loading' || isSessionLoading) {
    return <DashboardSkeleton />;
  }

  // Only show access denied if we're sure there's no session and we're not loading
  if (status === 'unauthenticated' && !isSessionLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600">You must be logged in to view the dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If we have a session or we're still potentially loading, show the dashboard
  const user = session?.user;
  const userRole = user?.role || 'viewer';

  // Check if user has appropriate role for dashboard access
  const hasAccess = hasDashboardAccess(userRole);

  // If user is viewer, show access denied component
  if (userRole === 'viewer') {
    return <AccessDenied />;
  }

  // Main dashboard content
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-500">
      {/* Header Section */}
      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            {translations.dashboardTitle}
          </h1>
          <p className="text-sm text-gray-500 sm:text-base">
            {translations.welcomeBack.replace('{name}', user?.name || 'User')}
          </p>
          {userRole && <p className="text-xs text-gray-400">Role: {formatRole(userRole)}</p>}
        </div>
        <div className="hidden sm:block">
          <p className="text-sm text-gray-500 lg:text-base">{translations.dashboardHappening}</p>
        </div>
      </div>

      {/* Stats Section */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4 sm:p-6">
                  <div className="h-20 sm:h-24 bg-gray-200 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        }
      >
        <DashboardStats />
      </Suspense>

      {/* Primary Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Inventory Chart */}
        <Suspense fallback={<ComponentSkeleton height="h-64 sm:h-80" />}>
          <InventoryChart />
        </Suspense>

        {/* Quick Actions */}
        <Suspense fallback={<ComponentSkeleton height="h-64 sm:h-80" />}>
          <QuickActions />
        </Suspense>
      </div>

      {/* Floor & Chamber Details Section */}
      <Suspense fallback={<ComponentSkeleton height="h-80 sm:h-96" />}>
        <FloorChamberDetails warehouses={warehouses} />
      </Suspense>

      {/* Secondary Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low Stock Alerts */}
        <Suspense fallback={<ComponentSkeleton height="h-80 sm:h-96" />}>
          <LowStockAlerts />
        </Suspense>

        {/* Recent Activity */}
        <Suspense fallback={<ComponentSkeleton height="h-80 sm:h-96" />}>
          <RecentActivity />
        </Suspense>
      </div>

      {/* Role-based Admin Section */}
      {(user?.role === 'admin' || user?.role === 'superAdmin') && (
        <div className="pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <h2 className="text-lg font-semibold text-gray-900">{translations.adminInsights}</h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">
                  {translations.systemPerformance}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-32 sm:h-40 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500 text-sm sm:text-base">
                    {translations.performanceComingSoon}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">{translations.userActivity}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-32 sm:h-40 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500 text-sm sm:text-base">
                    {translations.activityLogsComingSoon}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
