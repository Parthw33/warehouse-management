'use client';

import { ReactNode, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { useUserManagement } from '@/hooks/useUserManagement';
import { usePageTitle } from '@/hooks/usePageTitle';
import { SidebarUser } from '@/types/user';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { UserTable } from './components/UserTable';
import AccessRequestNotifications from './components/AccessRequestNotifications';
import Hindi from '../utils/language/Hindi';
import Marathi from '../utils/language/Marathi';
import English from '../utils/language/English';
import AccessDenied from '../dashboard/access-denied';
import { hasRouteAccess } from '@/lib/route-permissions';

export interface AppLayoutProps {
  children: ReactNode;
  user?: SidebarUser;
  sidebarCollapsed?: boolean;
  onSidebarToggle?: (collapsed: boolean) => void;
  translations: Record<string, string>;
}

export default function ManageUsers() {
  // Update page title based on active warehouse - must be called first
  usePageTitle();

  const {
    session,
    status,
    users,
    loading,
    selectedRole,
    isPending,
    handleRoleChange,
    handleUpdateRole,
    fetchUsers,
  } = useUserManagement();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Get translations based on user's preferred language
  let translations: Record<string, string> = English as Record<string, string>;
  if (session?.user?.preferredLanguage === 'hi') {
    translations = Hindi as Record<string, string>;
  } else if (session?.user?.preferredLanguage === 'mr') {
    translations = Marathi as Record<string, string>;
  }

  const handleSidebarToggle = (collapsed: boolean) => {
    setSidebarCollapsed(collapsed);
  };

  // Debug logging

  // Convert session user to SidebarUser format
  const sidebarUser: SidebarUser | undefined = session?.user
    ? {
        role: (session.user.role || 'user') as
          | 'user'
          | 'admin'
          | 'manager'
          | 'superAdmin'
          | 'viewer',
        name: session.user.name || undefined,
        email: session.user.email || undefined,
      }
    : undefined;

  // Check access control - only admin and superAdmin can access
  const userRole = session?.user?.role || 'viewer';
  if (status !== 'loading' && !hasRouteAccess(userRole, '/admin')) {
    return <AccessDenied restrictedPath="/admin" />;
  }

  // Loading State
  if (status === 'loading' || loading) {
    return (
      <AppLayout
        user={sidebarUser}
        onSidebarToggle={handleSidebarToggle}
        translations={translations}
        sidebarCollapsed={sidebarCollapsed}
        session={session ? { user: { role: session.user.role ?? undefined } } : undefined}
      >
        <Skeleton className="h-8 w-64" />
        <LoadingSkeleton rows={5} />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      user={sidebarUser}
      onSidebarToggle={handleSidebarToggle}
      translations={translations}
      sidebarCollapsed={sidebarCollapsed}
      session={session ? { user: { role: session.user.role ?? undefined } } : undefined}
    >
      {/* Access Request Notifications */}
      <div className="mb-6">
        <AccessRequestNotifications onRequestProcessed={fetchUsers} />
      </div>

      {/* User Management Table */}
      <div className="mt-6">
        <UserTable
          users={users?.map((user) => ({
            ...user,
            name: user.name || undefined,
          }))}
          selectedRoles={selectedRole}
          onRoleChange={handleRoleChange}
          onUpdateRole={handleUpdateRole}
          isPending={isPending}
        />
      </div>
      <div className="mt-4 text-xs text-gray-500">
        <p>* Swipe left/right to view more columns on mobile devices</p>
      </div>
    </AppLayout>
  );
}
