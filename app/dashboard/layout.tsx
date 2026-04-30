'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { useState, useEffect, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { SidebarSkeleton } from '@/components/layout/sidebar-skeleton';
import { HeaderSkeleton } from '@/components/layout/header-skeleton';
import { PageLoader } from '@/components/ui/global-loader';
import { cn } from '@/lib/utils';
import { usePageTitle } from '@/hooks/usePageTitle';
import English from '../utils/language/English';
import Hindi from '../utils/language/Hindi';
import Marathi from '../utils/language/Marathi';
import { SidebarUser, User } from '@/types/user';
import { CapacityRefreshProvider } from './context/CapacityRefreshContext';

// Inner layout component that has access to session
interface DashboardLayoutInnerProps {
  children: React.ReactNode;
}

function DashboardLayoutInner({ children }: DashboardLayoutInnerProps) {
  // Update page title based on active warehouse - must be called first
  usePageTitle();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  const { data: session, status } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations =
    preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;

  // Role-based access control
  useEffect(() => {
    if (status === 'loading') return;
    
    if (status === 'unauthenticated') {
      window.location.href = '/auth';
      return;
    }

    if (session?.user?.role === 'viewer') {
      setShowAccessDenied(true);
      // Auto-hide the message after 5 seconds
      setTimeout(() => setShowAccessDenied(false), 5000);
    }
  }, [session, status]);

  // Handle screen size changes
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);

      // Auto-close mobile sidebar on desktop
      if (!mobile && sidebarOpen) {
        setSidebarOpen(false);
      }

      // Reset collapse state on mobile
      if (mobile) {
        setSidebarCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen]);

  // Handle sidebar collapse state change
  const handleSidebarToggle = (collapsed: boolean) => {
    setSidebarCollapsed(collapsed);
  };

  // Calculate main content left padding based on sidebar state
  const getMainContentClass = () => {
    if (isMobile) {
      return 'lg:pl-0'; // No padding on mobile
    }
    return sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64';
  };

  // Show loading while checking authentication
  if (status === 'loading') {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar - Fixed positioning */}
      <div
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:flex lg:flex-col lg:z-30',
          'transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'lg:w-16' : 'lg:w-64'
        )}
      >
        <Suspense fallback={<SidebarSkeleton />}>
          <Sidebar
            isOpen={true}
            onClose={() => {}}
            user={session?.user as SidebarUser}
            onToggleCollapse={handleSidebarToggle}
            translations={translations}
          />
        </Suspense>
      </div>

      {/* Mobile Sidebar Overlay */}
      <Suspense fallback={<SidebarSkeleton />}>
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          user={session?.user as SidebarUser}
          className="lg:hidden"
          translations={translations}
        />
      </Suspense>

      {/* Main Content Area */}
      <div className={cn('transition-all duration-300 ease-in-out', getMainContentClass())}>
        {/* Header */}
        <div className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
          <Suspense fallback={<HeaderSkeleton />}>
            <Header
              onMenuClick={() => setSidebarOpen(true)}
              translations={translations}
              searchBar={true}
              warehouseName={true}
              userRole={
                session?.user?.role === 'admin' ||
                session?.user?.role === 'manager' ||
                session?.user?.role === 'user'
                  ? session.user.role
                  : undefined
              }
            />
          </Suspense>
        </div>

        {/* Page Content */}
        <main className="flex-1">
          {/* Access Denied Message for Viewers */}
          {showAccessDenied && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Access Denied
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>
                      You don't have access to the dashboard. Your account is currently in viewer mode. 
                      Contact an administrator to get full access.
                    </p>
                  </div>
                </div>
                <div className="ml-auto pl-3">
                  <div className="-mx-1.5 -my-1.5">
                    <button
                      onClick={() => setShowAccessDenied(false)}
                      className="inline-flex bg-red-50 rounded-md p-1.5 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600"
                    >
                      <span className="sr-only">Dismiss</span>
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div
            className={cn(
              'py-4 sm:py-6 transition-all duration-300',
              'px-4 sm:px-6',
              // Adjust horizontal padding based on sidebar state
              sidebarCollapsed && !isMobile ? 'lg:px-6' : 'lg:px-8'
            )}
          >
            <Suspense
              fallback={
                <div className="animate-in fade-in-50 duration-500">
                  <div className="space-y-6">
                    {/* Header skeleton */}
                    <div className="flex items-center justify-between">
                      <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
                      <div className="h-5 w-64 bg-gray-200 rounded animate-pulse" />
                    </div>

                    {/* Stats grid skeleton */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse" />
                      ))}
                    </div>

                    {/* Charts grid skeleton */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {[...Array(2)].map((_, i) => (
                        <div key={i} className="h-80 bg-gray-200 rounded-lg animate-pulse" />
                      ))}
                    </div>

                    {/* Additional content skeleton */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {[...Array(2)].map((_, i) => (
                        <div key={i} className="h-96 bg-gray-200 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  </div>
                </div>
              }
            >
              {children}
            </Suspense>
          </div>
        </main>
      </div>

      {/* Mobile menu backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

// Main layout component with SessionProvider
interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <CapacityRefreshProvider>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </CapacityRefreshProvider>
  );
}
