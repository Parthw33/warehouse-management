import { NavigationConfig, NavItem, SearchItem } from '@/types/navItems';
import {
  Home,
  Package,
  Plus,
  MapPin,
  ClipboardList,
  Archive,
  ShoppingCart,
  ArrowDownToLine,
  ArrowUpFromLine,
  Truck,
  BarChart3,
  Users,
  Settings,
  Building2,
  Receipt,
  CheckSquare,
  Briefcase,
  DollarSign,
  Receipt as ReceiptIcon,
} from 'lucide-react';

export const createNavigationConfig = (
  translations: any,
  userRole: string = 'user'
): NavigationConfig => {
  const mainNavItems: NavItem[] = [
    {
      href: '/dashboard',
      icon: Home,
      label: translations?.sidebarDashboard || 'Dashboard',
    },
    {
      href: '/dashboard/inventory',
      icon: Package,
      label: translations?.sidebarInventory || 'Inventory',
      children: [
        {
          href: '/inward',
          icon: Plus,
          label: translations?.sidebarAddItem || 'Add Item',
        },
        {
          href: '/dashboard/inventory/assign-location',
          icon: MapPin,
          label: translations?.sidebarAddLocation || 'Add Location',
        },
        {
          href: '/dashboard/inventory/categories',
          icon: ClipboardList,
          label: translations?.sidebarCategories || 'Categories',
        },
        {
          href: '/dashboard/inventory/adjustments',
          icon: Package,
          label: translations?.sidebarAdjustments || 'Adjustments',
        },
        {
          href: '/dashboard/inventory/archived',
          icon: Archive,
          label: translations?.sidebarArchivedItems || 'Archived Items',
        },
      ],
    },
    {
      href: '/dashboard/orders',
      icon: ShoppingCart,
      label: translations?.sidebarOrders || 'Orders',
      children: [
        {
          href: '/dashboard/orders/inbound',
          icon: ArrowDownToLine,
          label: translations?.sidebarInbound || 'Inbound',
        },
        {
          href: '/dashboard/orders/outbound',
          icon: ArrowUpFromLine,
          label: translations?.sidebarOutbound || 'Outbound',
        },
        {
          href: '/dashboard/orders/purchase',
          icon: ShoppingCart,
          label: translations?.sidebarPurchaseOrders || 'Purchase Orders',
        },
        {
          href: '/dashboard/orders/location',
          icon: ClipboardList,
          label: translations?.sidebarOrderLocations || 'Order Locations',
        },
      ],
    },
    // Labor & Wages - For Managers
    ...(userRole === 'manager' || userRole === 'admin' || userRole === 'superAdmin'
      ? [
          {
            href: '/dashboard/wage-bills',
            icon: Receipt,
            label: 'Wage Bills',
            children: [
              {
                href: '/dashboard/wage-bills/create',
                icon: Plus,
                label: 'Create Request',
              },
              {
                href: '/dashboard/wage-bills',
                icon: Receipt,
                label: 'My Requests',
              },
            ],
          },
        ]
      : []),
    // Approvals - For Admin & SuperAdmin only
    ...(userRole === 'admin' || userRole === 'superAdmin'
      ? [
          {
            href: '/dashboard/approvals',
            icon: CheckSquare,
            label: 'Approvals',
          },
        ]
      : []),
    {
      href: '/sample',
      icon: Package,
      label: translations?.sidebarSample || 'Sample',
      children: [
        {
          href: '/sample/inward',
          icon: ArrowDownToLine,
          label: translations?.sidebarSampleInward || 'Sample Inward',
        },
        {
          href: '/sample/outward',
          icon: ArrowUpFromLine,
          label: translations?.sidebarSampleOutward || 'Sample Outward',
        },
      ],
    },
    {
      href: '/payments',
      icon: DollarSign,
      label: translations?.sidebarPayments || 'Payments',
    },
    {
      href: '/billing',
      icon: ReceiptIcon,
      label: translations?.sidebarBilling || 'Billing',
    },
    {
      href: '/dashboard/suppliers',
      icon: Truck,
      label: translations?.sidebarSuppliers || 'Suppliers',
    },
  ];

  const systemNavItems: NavItem[] =
    userRole === 'admin' ||
    userRole === 'superAdmin' ||
    userRole === 'manager' ||
    userRole === 'user'
      ? [
          ...(userRole === 'admin' || userRole === 'superAdmin' || userRole === 'manager'
            ? [
                {
                  href: '/dashboard/inward-entries',
                  icon: ClipboardList,
                  label: translations?.sidebarInwardEntries || 'Inward Entries',
                },
              ]
            : []),
          {
            href: '/outward',
            icon: Truck,
            label: translations?.sidebarOutwardEntries || 'Outward Entries',
          },
          ...(userRole === 'admin' || userRole === 'superAdmin'
            ? [
                {
                  href: '/dashboard/warehouses',
                  icon: MapPin,
                  label: translations?.sidebarWarehouses || 'Warehouses',
                },
                {
                  href: '/admin',
                  icon: Users,
                  label: translations?.sidebarUsersRoles || 'Users & Roles',
                },
                {
                  href: '/dashboard/labors',
                  icon: ClipboardList,
                  label: translations?.sidebarLaborInformation || 'Labor Information',
                },
                {
                  href: '/dashboard/settings',
                  icon: Settings,
                  label: translations?.sidebarSettings || 'Settings',
                },
              ]
            : []),
          ...(userRole === 'manager'
            ? [
                {
                  href: '/dashboard/reports',
                  icon: BarChart3,
                  label: translations?.sidebarReports || 'Reports',
                },
              ]
            : []),
        ]
      : [];

  const generateSearchItems = (items: NavItem[], category: string): SearchItem[] => {
    const flatten = (arr: NavItem[], cat: string): SearchItem[] =>
      arr.flatMap((item) => [
        {
          id: item.href.replace(/\W+/g, '-'),
          label: item.label,
          href: item.href,
          icon: item.icon,
          category: cat,
          keywords: item.label.toLowerCase().split(/\s+/),
        },
        ...(item.children ? flatten(item.children, item.label) : []),
      ]);
    return flatten(items, category);
  };

  const searchItems = [
    ...generateSearchItems(mainNavItems, 'Main'),
    ...generateSearchItems(systemNavItems, 'System'),
  ];

  return {
    navItems: mainNavItems,
    systemNavItems,
    searchItems,
  };
};
