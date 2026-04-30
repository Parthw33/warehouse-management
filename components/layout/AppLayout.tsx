import { ReactNode } from 'react';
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
  return (
    <div className="flex h-screen bg-gray-50">
      {/* Static sidebar for desktop */}
      <div className="hidden lg:flex w-64">
        <Sidebar
          isOpen={true}
          onClose={() => {}}
          user={user}
          onToggleCollapse={onSidebarToggle}
          translations={translations}
        />
      </div>

      {/* Mobile sidebar */}
      <Sidebar
        isOpen={false}
        onClose={() => {}}
        user={user}
        onToggleCollapse={onSidebarToggle}
        className="lg:hidden"
        translations={translations}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          onMenuClick={() => {}}
          translations={{}}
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

        <main className="flex-1 overflow-y-auto">
          <div className="py-6">
            <div className="px-4 sm:px-6 lg:px-8">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
