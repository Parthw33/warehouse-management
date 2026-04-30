/**
 * Route Permissions Configuration
 *
 * This file defines role-based access control for all routes in the application.
 * Each route can specify which roles are allowed to access it.
 */

export type UserRole = 'admin' | 'superAdmin' | 'manager' | 'user' | 'viewer';

export interface RoutePermission {
  path: string;
  allowedRoles: UserRole[];
  description: string;
}

/**
 * Route permissions configuration
 * Routes are matched in order, with more specific paths first
 */
export const ROUTE_PERMISSIONS: RoutePermission[] = [
  // Admin-only routes
  {
    path: '/admin',
    allowedRoles: ['admin', 'superAdmin'],
    description: 'User management and role assignment',
  },

  // Settings - Admin and SuperAdmin only
  {
    path: '/dashboard/settings',
    allowedRoles: ['admin', 'superAdmin'],
    description: 'System settings and configuration',
  },

  // Inward Entries - Admin, SuperAdmin, and Manager
  {
    path: '/dashboard/inward-entries',
    allowedRoles: ['admin', 'superAdmin', 'manager'],
    description: 'View and manage inward entries',
  },

  // Wage Bills - Manager, Admin, SuperAdmin
  {
    path: '/dashboard/wage-bills',
    allowedRoles: ['manager', 'admin', 'superAdmin'],
    description: 'Labor wage bill management',
  },

  // Approvals - Admin and SuperAdmin only
  {
    path: '/dashboard/approvals',
    allowedRoles: ['admin', 'superAdmin'],
    description: 'Approve or reject wage bill requests',
  },

  // Reports - Admin, SuperAdmin, and Manager
  {
    path: '/dashboard/reports',
    allowedRoles: ['admin', 'superAdmin', 'manager'],
    description: 'Analytics and reporting',
  },

  // Warehouses - Admin and SuperAdmin
  {
    path: '/dashboard/warehouses',
    allowedRoles: ['admin', 'superAdmin'],
    description: 'Warehouse management',
  },

  // Inventory routes - All dashboard users
  {
    path: '/dashboard/inventory',
    allowedRoles: ['admin', 'superAdmin', 'manager', 'user'],
    description: 'Inventory management',
  },

  // Orders routes - All dashboard users
  {
    path: '/dashboard/orders',
    allowedRoles: ['admin', 'superAdmin', 'manager', 'user'],
    description: 'Order management',
  },

  // Suppliers - All dashboard users
  {
    path: '/dashboard/suppliers',
    allowedRoles: ['admin', 'superAdmin', 'manager', 'user'],
    description: 'Supplier management',
  },

  // Inward page - All dashboard users
  {
    path: '/inward',
    allowedRoles: ['admin', 'superAdmin', 'manager', 'user'],
    description: 'Inward entry management',
  },

  // Outward page - All dashboard users
  {
    path: '/outward',
    allowedRoles: ['admin', 'superAdmin', 'manager', 'user'],
    description: 'Outward entry/dispatch management',
  },

  // Sample pages - All dashboard users
  {
    path: '/sample',
    allowedRoles: ['admin', 'superAdmin', 'manager', 'user'],
    description: 'Sample management',
  },

  // Labor management - Admin, SuperAdmin, Manager
  {
    path: '/dashboard/labors',
    allowedRoles: ['admin', 'superAdmin', 'manager'],
    description: 'Labor information and management',
  },

  // Billing - Admin, SuperAdmin, Manager
  {
    path: '/billing',
    allowedRoles: ['admin', 'superAdmin', 'manager'],
    description: 'Billing and invoice management',
  },

  // Payments - Admin, SuperAdmin, Manager
  {
    path: '/payments',
    allowedRoles: ['admin', 'superAdmin', 'manager'],
    description: 'Payment tracking and management',
  },

  // General dashboard - All dashboard users (user, manager, admin, superAdmin)
  {
    path: '/dashboard',
    allowedRoles: ['admin', 'superAdmin', 'manager', 'user'],
    description: 'Dashboard overview',
  },
];

/**
 * Check if a user role has access to a specific route
 */
export function hasRouteAccess(userRole: string, routePath: string): boolean {
  // Find the most specific matching route permission
  for (const permission of ROUTE_PERMISSIONS) {
    if (routePath.startsWith(permission.path)) {
      return permission.allowedRoles.includes(userRole as UserRole);
    }
  }

  // If no specific permission found, deny access
  return false;
}

/**
 * Get the required roles for a specific route
 */
export function getRequiredRoles(routePath: string): UserRole[] {
  for (const permission of ROUTE_PERMISSIONS) {
    if (routePath.startsWith(permission.path)) {
      return permission.allowedRoles;
    }
  }
  return [];
}

/**
 * Get a user-friendly description of route access requirements
 */
export function getAccessRequirementDescription(routePath: string): string {
  for (const permission of ROUTE_PERMISSIONS) {
    if (routePath.startsWith(permission.path)) {
      return permission.description;
    }
  }
  return 'This resource';
}

/**
 * Role hierarchy for display purposes
 */
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  viewer: 0,
  user: 1,
  manager: 2,
  admin: 3,
  superAdmin: 4,
};

/**
 * Get formatted role name
 */
export function formatRoleName(role: string): string {
  const roleMap: Record<string, string> = {
    viewer: 'Viewer',
    user: 'User',
    manager: 'Manager',
    admin: 'Admin',
    superAdmin: 'Super Admin',
  };
  return roleMap[role] || role;
}

/**
 * Get role description
 */
export function getRoleDescription(role: string): string {
  const descriptions: Record<string, string> = {
    viewer: 'View-only access to public pages',
    user: 'Standard dashboard access with inventory and order management',
    manager: 'Enhanced access including reports and team management',
    admin: 'Full system access including settings and user management',
    superAdmin: 'Complete administrative control over the entire system',
  };
  return descriptions[role] || 'No description available';
}

/**
 * Get role color for UI display
 */
export function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    viewer: 'text-gray-600 bg-gray-100',
    user: 'text-blue-600 bg-blue-100',
    manager: 'text-purple-600 bg-purple-100',
    admin: 'text-orange-600 bg-orange-100',
    superAdmin: 'text-red-600 bg-red-100',
  };
  return colors[role] || 'text-gray-600 bg-gray-100';
}
