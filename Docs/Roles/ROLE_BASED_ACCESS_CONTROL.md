# Role-Based Access Control (RBAC) Documentation

## Overview

This warehouse management application implements a comprehensive Role-Based Access Control (RBAC) system that manages user permissions across different routes and features. The system is designed to be flexible, maintainable, and easy to extend.

## User Roles

The system supports five distinct user roles, each with different levels of access:

### 1. **Viewer**

- **Access Level**: Minimal
- **Permissions**: View-only access to public pages
- **Restrictions**: Cannot access dashboard or any protected features
- **Use Case**: External stakeholders, read-only observers

### 2. **User**

- **Access Level**: Standard
- **Permissions**:
  - Dashboard access
  - Inventory management (view, add, update)
  - Order management (inbound/outbound)
  - Supplier management
  - Inward entry creation
- **Restrictions**: Cannot access settings, warehouses, or admin features
- **Use Case**: Regular warehouse staff, operators

### 3. **Manager**

- **Access Level**: Enhanced
- **Permissions**:
  - All User permissions
  - Reports and analytics access
  - Team management features
- **Restrictions**: Cannot access system settings, warehouse configuration, or user role management
- **Use Case**: Team leads, supervisors

### 4. **Admin**

- **Access Level**: High
- **Permissions**:
  - All Manager permissions
  - System settings access
  - Warehouse management
  - User role management
  - Full administrative control
- **Restrictions**: None (except super admin exclusive features if any)
- **Use Case**: System administrators

### 5. **Super Admin**

- **Access Level**: Complete
- **Permissions**: Full system access, all features unlocked
- **Restrictions**: None
- **Use Case**: System owners, primary administrators

## Route Permissions

### Protected Routes

The following routes are protected with specific role requirements:

| Route                    | Allowed Roles                    | Description                         |
| ------------------------ | -------------------------------- | ----------------------------------- |
| `/admin`                 | admin, superAdmin                | User management and role assignment |
| `/dashboard/settings`    | admin, superAdmin                | System settings and configuration   |
| `/dashboard/reports`     | admin, superAdmin, manager       | Analytics and reporting             |
| `/dashboard/warehouses`  | admin, superAdmin                | Warehouse management                |
| `/dashboard/inventory/*` | admin, superAdmin, manager, user | Inventory operations                |
| `/dashboard/orders/*`    | admin, superAdmin, manager, user | Order management                    |
| `/dashboard/suppliers`   | admin, superAdmin, manager, user | Supplier management                 |
| `/inward`                | admin, superAdmin, manager, user | Inward entry management             |
| `/dashboard`             | admin, superAdmin, manager, user | Dashboard home                      |

### Public Routes

- `/` - Home page (accessible to all authenticated users)
- `/auth` - Authentication pages
- `/offline` - Offline page

## Implementation Details

### 1. Route Permissions Configuration

The route permissions are centrally defined in `lib/route-permissions.ts`:

```typescript
export const ROUTE_PERMISSIONS: RoutePermission[] = [
  {
    path: '/admin',
    allowedRoles: ['admin', 'superAdmin'],
    description: 'User management and role assignment',
  },
  // ... more routes
];
```

**Benefits**:

- Single source of truth for all route permissions
- Easy to update and maintain
- Centralized permission logic

### 2. Middleware Protection

The middleware (`middleware.ts`) intercepts all requests and checks permissions before allowing access:

```typescript
if (matchedRoute) {
  if (!hasRouteAccess(userRole, pathname)) {
    return NextResponse.redirect(
      new URL(`/dashboard/access-denied?path=${restrictedPath}`, nextUrl)
    );
  }
}
```

**Features**:

- Checks authentication status
- Validates user role against route permissions
- Redirects unauthorized users to access denied page
- Preserves callback URLs for post-login redirection

### 3. Page-Level Protection

Each protected page includes client-side access control as a secondary layer:

```typescript
export default function SettingsPage() {
  const { data: session, status } = useSession();
  const userRole = session?.user?.role || 'viewer';

  if (status !== 'loading' && !hasRouteAccess(userRole, '/dashboard/settings')) {
    return <AccessDenied restrictedPath="/dashboard/settings" />;
  }

  // ... page content
}
```

**Benefits**:

- Defense in depth
- Better user experience with immediate feedback
- No flash of unauthorized content

### 4. Dynamic Access Denied Page

The access denied page (`app/dashboard/access-denied.tsx`) dynamically displays:

- User's current role with color-coded badge
- Role description and capabilities
- Required roles for the restricted resource
- Role hierarchy explanation
- Navigation options

**Example Display**:

```
Access Restricted
Welcome, John Doe!
Your current role: Manager

You don't have permission to access this page
System settings and configuration requires higher access privileges.

Required Access Level: Admin, Super Admin
```

## Navigation Integration

The navigation menu automatically adapts based on user role:

```typescript
const systemNavItems: NavItem[] =
  userRole === 'admin' || userRole === 'superAdmin'
    ? [
        { href: '/dashboard/warehouses', label: 'Warehouses' },
        { href: '/admin', label: 'Users & Roles' },
        { href: '/dashboard/settings', label: 'Settings' },
        { href: '/dashboard/reports', label: 'Reports' },
      ]
    : [];
```

**Features**:

- Users only see menu items they can access
- Prevents confusion and accidental access attempts
- Clean, role-appropriate UI

## Utility Functions

### Core Functions

Located in `lib/route-permissions.ts`:

- `hasRouteAccess(userRole, routePath)` - Check if a role can access a route
- `getRequiredRoles(routePath)` - Get allowed roles for a route
- `formatRoleName(role)` - Format role for display
- `getRoleDescription(role)` - Get role description
- `getRoleColor(role)` - Get color class for role badge

### Helper Functions

Located in `lib/utils.ts`:

- `hasDashboardAccess(role)` - Check if user can access dashboard
- `hasAdminAccess(role)` - Check if user has admin privileges
- `hasManagerAccess(role)` - Check if user has manager-level access
- `isValidRole(role)` - Validate if role exists

## Adding New Protected Routes

To add a new protected route:

1. **Update Route Permissions** (`lib/route-permissions.ts`):

```typescript
{
  path: '/dashboard/new-feature',
  allowedRoles: ['admin', 'superAdmin', 'manager'],
  description: 'New feature description',
}
```

2. **Add Middleware Protection** (automatic if pattern matches):
   The middleware automatically protects routes based on the configuration.

3. **Add Page-Level Protection**:

```typescript
import AccessDenied from '../access-denied';
import { hasRouteAccess } from '@/lib/route-permissions';

export default function NewFeaturePage() {
  const { data: session } = useSession();
  const userRole = session?.user?.role || 'viewer';

  if (!hasRouteAccess(userRole, '/dashboard/new-feature')) {
    return <AccessDenied restrictedPath="/dashboard/new-feature" />;
  }

  // ... page content
}
```

4. **Update Navigation** (if needed):

```typescript
// In components/layout/navItems.tsx
const mainNavItems: NavItem[] = [
  {
    href: '/dashboard/new-feature',
    icon: FeatureIcon,
    label: 'New Feature',
  },
];
```

## Security Best Practices

### 1. Defense in Depth

- Middleware checks (server-side)
- Page-level checks (client-side)
- API route protection (server-side)

### 2. Session Management

- Roles stored in JWT token
- Session automatically refreshed on role updates
- Secure session timeout (1 day)

### 3. Role Validation

- Roles validated against enum in database schema
- Default role (viewer) assigned if no role specified
- Role changes logged and auditable

### 4. API Protection

All API routes should verify user roles:

```typescript
// In API route
import { auth } from '@/auth';
import { hasAdminAccess } from '@/lib/utils';

export async function POST(request: Request) {
  const session = await auth();

  if (!session || !hasAdminAccess(session.user.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  // ... API logic
}
```

## Testing Access Control

### Manual Testing Checklist

Test with each role:

- [ ] Viewer
  - Cannot access /dashboard
  - Cannot access /admin
  - Cannot access /dashboard/settings
  - Redirected to home page

- [ ] User
  - Can access /dashboard
  - Can access /dashboard/inventory
  - Cannot access /dashboard/settings
  - Cannot access /admin
  - Sees access denied page for restricted routes

- [ ] Manager
  - Has all User permissions
  - Can access /dashboard/reports
  - Cannot access /dashboard/settings
  - Cannot access /admin
  - Cannot access /dashboard/warehouses

- [ ] Admin
  - Can access all routes except specific superAdmin features
  - Can access /admin
  - Can access /dashboard/settings
  - Can access /dashboard/warehouses

- [ ] Super Admin
  - Full access to all routes
  - All features unlocked

### Direct URL Access Testing

Test bypassing navigation:

1. Log in as a Manager
2. Manually navigate to `/dashboard/settings`
3. Should see access denied page with role information
4. Should not see settings content

## Troubleshooting

### Issue: User can access restricted route

**Check**:

1. Route is listed in `ROUTE_PERMISSIONS`
2. Middleware matcher includes the route pattern
3. Page has client-side access check
4. Session contains correct role
5. Browser cache cleared

### Issue: Access denied page shows wrong information

**Check**:

1. Query parameter `?path=` is being passed correctly
2. Route matches exactly in `ROUTE_PERMISSIONS`
3. User session is up to date

### Issue: Role update not reflected immediately

**Solution**:

- Session refresh implemented on role update
- User sees changes after page reload
- Clear browser cache if issues persist

## Future Enhancements

Potential improvements to the RBAC system:

1. **Granular Permissions**: Move from role-based to permission-based for finer control
2. **Dynamic Roles**: Admin UI to create custom roles
3. **Temporary Access**: Time-limited role elevations
4. **Audit Logging**: Track all access attempts and denials
5. **Resource-Level Permissions**: Per-item access control (e.g., specific warehouses)
6. **Multi-Tenancy**: Organization-level role isolation

## Conclusion

This RBAC system provides a robust, maintainable, and user-friendly way to manage access control in the warehouse management application. It follows security best practices while remaining flexible for future enhancements.

For questions or issues, please refer to the codebase or contact the development team.
