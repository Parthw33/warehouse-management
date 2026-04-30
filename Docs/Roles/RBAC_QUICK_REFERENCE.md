# RBAC Quick Reference Card

## 🎯 Quick Role Permissions

| Role | Dashboard | Inventory | Orders | Reports | Settings | Warehouses | Admin |
|------|-----------|-----------|--------|---------|----------|------------|-------|
| Viewer | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| User | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manager | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| SuperAdmin | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## 🔧 Common Code Snippets

### Protect a Page Component

```typescript
import AccessDenied from '../access-denied';
import { hasRouteAccess } from '@/lib/route-permissions';
import { useSession } from 'next-auth/react';

export default function YourPage() {
  const { data: session, status } = useSession();
  const userRole = session?.user?.role || 'viewer';

  // Loading state
  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  // Access check
  if (!hasRouteAccess(userRole, '/your/route/path')) {
    return <AccessDenied restrictedPath="/your/route/path" />;
  }

  // Your page content
  return <div>Protected Content</div>;
}
```

### Add a New Protected Route

**1. Update `lib/route-permissions.ts`:**
```typescript
{
  path: '/dashboard/new-feature',
  allowedRoles: ['admin', 'superAdmin', 'manager'],
  description: 'Feature description',
}
```

**2. The middleware automatically protects it!**

### Check Role in Component

```typescript
import { useSession } from 'next-auth/react';
import { hasRouteAccess } from '@/lib/route-permissions';

function MyComponent() {
  const { data: session } = useSession();
  const userRole = session?.user?.role || 'viewer';
  
  const canAccessReports = hasRouteAccess(userRole, '/dashboard/reports');
  
  return (
    <div>
      {canAccessReports && <ReportsLink />}
    </div>
  );
}
```

### Protect API Route

```typescript
import { auth } from '@/auth';
import { hasAdminAccess } from '@/lib/utils';

export async function POST(request: Request) {
  const session = await auth();
  
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  if (!hasAdminAccess(session.user.role)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  // Your API logic here
}
```

### Conditional Rendering by Role

```typescript
import { useSession } from 'next-auth/react';
import { hasAdminAccess, hasManagerAccess } from '@/lib/utils';

function Dashboard() {
  const { data: session } = useSession();
  const userRole = session?.user?.role || 'viewer';
  
  return (
    <div>
      {/* Everyone with dashboard access sees this */}
      <DashboardStats />
      
      {/* Only managers and above */}
      {hasManagerAccess(userRole) && <ReportsSection />}
      
      {/* Only admins */}
      {hasAdminAccess(userRole) && <AdminPanel />}
    </div>
  );
}
```

## 📚 Key Functions

### From `lib/route-permissions.ts`

```typescript
// Check if user can access a route
hasRouteAccess(userRole: string, routePath: string): boolean

// Get required roles for a route
getRequiredRoles(routePath: string): UserRole[]

// Format role name for display
formatRoleName(role: string): string
// Example: 'admin' → 'Admin'

// Get role description
getRoleDescription(role: string): string
// Example: 'admin' → 'Full system access...'

// Get role color class
getRoleColor(role: string): string
// Example: 'admin' → 'text-orange-600 bg-orange-100'
```

### From `lib/utils.ts`

```typescript
// Check if user can access dashboard
hasDashboardAccess(role: string): boolean
// Returns true for: user, manager, admin, superAdmin

// Check if user has admin privileges
hasAdminAccess(role: string): boolean
// Returns true for: admin, superAdmin

// Check if user has manager-level access
hasManagerAccess(role: string): boolean
// Returns true for: manager, admin, superAdmin

// Validate role
isValidRole(role: string): boolean
// Returns true if role is one of: viewer, user, manager, admin, superAdmin
```

## 🎨 UI Components

### Show Role Badge

```typescript
import { formatRoleName, getRoleColor } from '@/lib/route-permissions';

function UserProfile({ role }: { role: string }) {
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(role)}`}>
      {formatRoleName(role)}
    </span>
  );
}
```

### Access Denied Component

```typescript
import AccessDenied from '@/app/dashboard/access-denied';

// With specific path
<AccessDenied restrictedPath="/dashboard/settings" />

// Without path (uses current pathname)
<AccessDenied />
```

## 🔍 Debugging

### Check User Session

```typescript
import { useSession } from 'next-auth/react';

function DebugSession() {
  const { data: session, status } = useSession();
  
  console.log('Status:', status);
  console.log('User Role:', session?.user?.role);
  console.log('User Email:', session?.user?.email);
  
  return null;
}
```

### Test Route Access

```typescript
import { hasRouteAccess } from '@/lib/route-permissions';

// Test in browser console
console.log(hasRouteAccess('manager', '/dashboard/reports')); // true
console.log(hasRouteAccess('user', '/dashboard/settings')); // false
console.log(hasRouteAccess('admin', '/admin')); // true
```

## ⚠️ Common Pitfalls

### ❌ Don't Do This

```typescript
// Hardcoded role checks
if (userRole === 'admin' || userRole === 'superAdmin') {
  // This is not maintainable
}
```

### ✅ Do This Instead

```typescript
// Use utility functions
if (hasAdminAccess(userRole)) {
  // Much better!
}

// Or use route-based checks
if (hasRouteAccess(userRole, '/admin')) {
  // Even better for route-specific checks!
}
```

### ❌ Don't Do This

```typescript
// Forgetting to check loading state
const { data: session } = useSession();
const userRole = session?.user?.role; // Could be undefined!

if (!hasRouteAccess(userRole, '/route')) {
  return <AccessDenied />;
}
```

### ✅ Do This Instead

```typescript
// Always check loading state first
const { data: session, status } = useSession();

if (status === 'loading') {
  return <LoadingSpinner />;
}

const userRole = session?.user?.role || 'viewer';

if (!hasRouteAccess(userRole, '/route')) {
  return <AccessDenied />;
}
```

## 🚀 Performance Tips

1. **Use Middleware First**: Middleware catches unauthorized access before rendering
2. **Add Page-Level Checks**: Secondary defense layer
3. **Avoid Unnecessary Checks**: Don't check access for public components
4. **Cache Session**: useSession() is already optimized with caching

## 📝 Testing Checklist

- [ ] Test with each role (viewer, user, manager, admin, superAdmin)
- [ ] Try direct URL access to protected routes
- [ ] Verify access denied page shows correct information
- [ ] Check that navigation only shows accessible items
- [ ] Test role updates (should work after refresh)
- [ ] Verify middleware redirects work correctly

## 🔗 Related Files

- **Route Config**: `lib/route-permissions.ts`
- **Middleware**: `middleware.ts`
- **Utilities**: `lib/utils.ts`
- **Access Denied**: `app/dashboard/access-denied.tsx`
- **Navigation**: `components/layout/navItems.tsx`

## 📖 Full Documentation

For complete documentation, see:
- `ROLE_BASED_ACCESS_CONTROL.md` - Comprehensive guide
- `RBAC_IMPLEMENTATION_SUMMARY.md` - Implementation details
- `RBAC_FLOW_DIAGRAM.md` - Visual flow diagrams

## 💡 Quick Tips

1. **Always use `|| 'viewer'`** when getting user role to have a safe default
2. **Check loading state** before checking permissions
3. **Use `hasRouteAccess()`** for route-specific checks
4. **Use helper functions** (`hasAdminAccess`, etc.) for general role checks
5. **Update route-permissions.ts** when adding new protected routes
6. **Add page-level checks** even though middleware protects routes
7. **Test with different roles** before deploying

## 🆘 Need Help?

1. Check if route is in `ROUTE_PERMISSIONS` array
2. Verify user session contains correct role
3. Clear browser cache and cookies
4. Check middleware matcher includes your route
5. Look at browser console for errors
6. Review `ROLE_BASED_ACCESS_CONTROL.md` for detailed docs

---

**Last Updated**: Implementation Complete
**Version**: 1.0
**Status**: ✅ Production Ready

