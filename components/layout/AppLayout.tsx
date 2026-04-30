'use client';

import { ReactNode, useState } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { SidebarUser } from '@/types/user';
import { Header } from '@/components/layout/header';

export interface AppLayoutProps {
  children: ReactNode;
  user?: SidebarUser;
  session?: { user?: { role?: string } };
  sidebarCollapsed?: boolean;
  onSidebarToggle?: (collapsed: boolean) => void;
  translations: Record<string, string>;
}

export function AppLayout({
  children,
  user,
  session,
  sidebarCollapsed = false,
  onSidebarToggle,
  translations,
}: AppLayoutProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const role = session?.user?.role;
  const headerUserRole =
    role === 'admin' || role === 'manager' || role === 'user' || role === 'superAdmin'
      ? (role as 'admin' | 'manager' | 'user' | 'superAdmin')
      : undefined;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <div className="hidden w-64 lg:flex">
        <Sidebar
          isOpen={true}
          onClose={() => {}}
          user={user}
          onToggleCollapse={onSidebarToggle}
          translations={translations}
        />
      </div>

      {/* Mobile drawer */}
      <Sidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        user={user}
        onToggleCollapse={onSidebarToggle}
        className="lg:hidden"
        translations={translations}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          onMenuClick={() => setMobileSidebarOpen(true)}
          translations={translations}
          searchBar={true}
          warehouseName={true}
          userRole={headerUserRole}
        />

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="py-6">
            <div className="px-4 sm:px-6 lg:px-8">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
