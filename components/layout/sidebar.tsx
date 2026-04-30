'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useEffect, useState } from 'react';
import {
  X, Package2, Shield, ChevronDown, ChevronRight, Menu,
  Home, Package, Plus, MapPin, ClipboardList, Clipboard,
  Archive, ShoppingCart, ArrowDownToLine, ArrowUpFromLine,
  Truck, Users, Settings, BarChart3
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { getNavItems, getSystemNavItems } from '@/hooks/navHooks';
import { SidebarProps, SidebarUser } from '@/types/user';
import { NavItem } from '@/types/navItems';
import { NavItemComponent } from './navItemComp';

// Types
export interface User {
  role: 'admin' | 'manager' | 'superAdmin' | 'viewer' | 'user';
  name?: string;
  email?: string;
}

//   // Auto-expand parent if child is active
//   useEffect(() => {
//     if (isChildActive && hasChildren) {
//       setIsExpanded(true);
//     }
//   }, [isChildActive, hasChildren]);

//   const handleClick = (e: React.MouseEvent) => {
//     if (hasChildren) {
//       e.preventDefault();
//       setIsExpanded(!isExpanded);
//     } else {
//       onClose();
//     }
//   };

//   return (
//     <div className="w-full">
//       <Link href={item.href} onClick={handleClick} className="block">
//         <Button
//           variant={isActive || isChildActive ? 'secondary' : 'ghost'}
//           className={cn(
//             'w-full justify-start transition-all duration-200 hover:bg-gray-100',
//             level === 0 ? 'h-10' : 'h-9 text-sm',
//             level > 0 && 'ml-4 w-[calc(100%-1rem)]',
//             isCollapsed && level === 0 && 'justify-center px-2'
//           )}
//           size={level === 0 ? 'default' : 'sm'}
//         >
//           <item.icon
//             className={cn(
//               'h-4 w-4 flex-shrink-0',
//               !isCollapsed && level === 0 && 'mr-3',
//               !isCollapsed && level > 0 && 'mr-2'
//             )}
//           />
//           {!isCollapsed && (
//             <>
//               <span className="flex-1 text-left truncate">{item.label}</span>
//               {hasChildren && (
//                 <div className="ml-auto">
//                   {isExpanded ? (
//                     <ChevronDown className="h-4 w-4" />
//                   ) : (
//                     <ChevronRight className="h-4 w-4" />
//                   )}
//                 </div>
//               )}
//             </>
//           )}
//         </Button>
//       </Link>

//       {/* Children */}
//       {hasChildren && isExpanded && !isCollapsed && (
//         <div className="mt-1 space-y-1">
//           {item.children!.map((child) => (
//             <NavItemComponent
//               key={child.href}
//               item={child}
//               pathname={pathname}
//               onClose={onClose}
//               level={level + 1}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

export function Sidebar({
  isOpen,
  onClose,
  user,
  className,
  onToggleCollapse,
  translations,
}: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeWarehouse, setActiveWarehouse] = useState<string>('Warehouse Pro');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLoadingWarehouse, setIsLoadingWarehouse] = useState(true);

  const fetchActiveWarehouse = async () => {
    try {
      setIsLoadingWarehouse(true);
      const result = await getActiveWarehouse();

      if (result.success && result.warehouse) {
        setActiveWarehouse(result.warehouse.name);
      } else {
        setActiveWarehouse('Warehouse Pro');
      }
    } catch (error) {
      setActiveWarehouse('Warehouse Pro');
    } finally {
      setIsLoadingWarehouse(false);
    }
  };

  useEffect(() => {
    fetchActiveWarehouse();
  }, [refreshTrigger]);

  // Listen for storage events (when warehouse changes happen in other tabs)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'warehouse-updated' || e.key === 'active-warehouse-changed') {
        fetchActiveWarehouse();
      }
    };

    const handleWarehouseUpdate = () => {
      fetchActiveWarehouse();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('warehouse-updated', handleWarehouseUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('warehouse-updated', handleWarehouseUpdate);
    };
  }, []);

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setIsCollapsed(false); // Always expanded on mobile when open
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const toggleCollapse = () => {
    if (!isMobile) {
      const newCollapsed = !isCollapsed;
      setIsCollapsed(newCollapsed);
      onToggleCollapse?.(newCollapsed);
    }
  };

  const sidebarWidth = isCollapsed ? 'w-16' : 'w-64';

  // Navigation configuration (inside the component to access translations)
  const mainNavItems = getNavItems(translations, user?.role || 'user');

  const systemItems = getSystemNavItems(translations, user?.role || 'user');

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          // Base styles
          'fixed inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transition-all duration-300 ease-in-out',
          'flex flex-col shadow-lg lg:shadow-sm',

          // Width handling
          isMobile ? 'w-64' : sidebarWidth,

          // Mobile positioning
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',

          className
        )}
      >
        {/* Header */}
        <div
          className={cn(
            'flex items-start border-b border-gray-200 px-4 py-2',
            'min-h-[4rem]', // Remove max-height constraint to allow auto-resize
            isCollapsed && !isMobile ? 'justify-center px-2' : 'justify-between'
          )}
        >
          <div
            className={cn('flex items-start space-x-3', isCollapsed && !isMobile && 'space-x-0')}
          >
            <div className="flex-shrink-0 mt-1">
              <Package2 className="h-8 w-8 text-blue-600" />
            </div>
            {(!isCollapsed || isMobile) && (
              <div className="flex flex-col min-w-0 flex-1">
                {isLoadingWarehouse ? (
                  <div className="space-y-2">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                ) : (
                  <>
                    <span className="text-lg font-bold text-gray-900 leading-tight break-words whitespace-normal">
                      {activeWarehouse || translations?.sidebarBrand || 'WarehousePro'}
                    </span>
                    {user && (
                      <span className="text-xs text-gray-500 capitalize mt-1">
                        {translations?.sidebarRoleDashboard?.replace('{role}', user?.role) ||
                          `${user?.role} Dashboard`}
                      </span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-1 flex-shrink-0">
            {/* Collapse toggle for desktop */}
            {!isMobile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleCollapse}
                className="p-1.5 hover:bg-gray-100"
                title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                <Menu className="h-4 w-4" />
              </Button>
            )}

            {/* Close button for mobile */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="lg:hidden p-1.5 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <ScrollArea className="flex-1 px-3 py-4">
            <nav className="space-y-6">
              {/* Main Navigation */}
              <div>
                {(!isCollapsed || isMobile) && (
                  <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {translations?.sidebarMainSection || 'Main'}
                  </h3>
                )}
                <div className="space-y-1">
                  {mainNavItems.map((item: any) => (
                    <NavItemComponent
                      key={item.href}
                      item={item}
                      pathname={pathname}
                      onClose={onClose}
                      isCollapsed={isCollapsed && !isMobile}
                    />
                  ))}
                </div>
              </div>

              {/* System links (Users & Roles, etc.) — items are already role-filtered in nav config */}
              {systemItems.length > 0 && (
                <>
                  <Separator className="my-4" />
                  <div>
                    {(!isCollapsed || isMobile) && (
                      <div className="flex items-center px-3 mb-2">
                        <Shield className="h-3 w-3 mr-2 text-amber-600" />
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          {translations?.sidebarSystemSection || 'System'}
                        </h3>
                      </div>
                    )}
                    <div className="space-y-1">
                      {systemItems.map((item: any) => (
                        <NavItemComponent
                          key={item.href}
                          item={item}
                          pathname={pathname}
                          onClose={onClose}
                          isCollapsed={isCollapsed && !isMobile}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </nav>
          </ScrollArea>

          {/* Footer */}
          {(!isCollapsed || isMobile) && user && (
            <div className="border-t border-gray-200 p-4">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">
                    {user.name
                      ? user.name.charAt(0).toUpperCase()
                      : translations?.sidebarUserInitial}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.name || translations?.sidebarUser}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user.email || `${user.role} ${translations?.sidebarAccount}`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
