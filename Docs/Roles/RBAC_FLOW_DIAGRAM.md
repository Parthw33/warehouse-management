# RBAC Flow Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Request                             │
│                              ↓                                   │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│                      MIDDLEWARE (middleware.ts)                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  1. Check if user is authenticated                      │    │
│  │  2. Get user role from session                          │    │
│  │  3. Match route against ROUTE_PERMISSIONS               │    │
│  │  4. Call hasRouteAccess(role, path)                     │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                               ↓
                    ┌──────────┴──────────┐
                    │                     │
              ✅ Authorized         ❌ Unauthorized
                    │                     │
                    ↓                     ↓
         ┌──────────────────┐   ┌─────────────────────┐
         │  Allow Access    │   │  Redirect to        │
         │  Continue to     │   │  /dashboard/        │
         │  Page Component  │   │  access-denied      │
         └──────────────────┘   │  ?path={route}      │
                    │            └─────────────────────┘
                    ↓                     │
         ┌──────────────────┐            │
         │  PAGE COMPONENT  │            │
         │  (Secondary      │            │
         │   Check)         │            │
         │                  │            │
         │  if (!hasRoute   │            │
         │    Access(...))  │            │
         │    return        │            │
         │    <AccessDenied>│            │
         └──────────────────┘            │
                    │                     │
                    ↓                     ↓
         ┌──────────────────┐   ┌─────────────────────┐
         │  Render Page     │   │  Show Access        │
         │  Content         │   │  Denied Page        │
         └──────────────────┘   └─────────────────────┘
```

## Permission Check Flow

```
┌─────────────────────────────────────────────────────────────────┐
│              hasRouteAccess(userRole, routePath)                 │
│                                                                  │
│  1. Loop through ROUTE_PERMISSIONS array                        │
│  2. Find route that matches the requested path                  │
│  3. Check if userRole is in allowedRoles array                  │
│  4. Return true/false                                           │
└─────────────────────────────────────────────────────────────────┘
                               ↓
                    ┌──────────┴──────────┐
                    │                     │
               true (allowed)      false (denied)
                    │                     │
                    ↓                     ↓
         ┌──────────────────┐   ┌─────────────────────┐
         │  User can        │   │  User cannot        │
         │  access route    │   │  access route       │
         └──────────────────┘   └─────────────────────┘
```

## Role Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                        Role Hierarchy                            │
│                     (Access Levels ↑)                            │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  SUPER ADMIN (Level 4)                                 │    │
│  │  • Full system access                                  │    │
│  │  • All features unlocked                               │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↑                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  ADMIN (Level 3)                                       │    │
│  │  • User management (/admin)                            │    │
│  │  • System settings (/dashboard/settings)               │    │
│  │  • Warehouse management (/dashboard/warehouses)        │    │
│  │  • All Manager permissions                             │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↑                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  MANAGER (Level 2)                                     │    │
│  │  • Reports & Analytics (/dashboard/reports)            │    │
│  │  • All User permissions                                │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↑                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  USER (Level 1)                                        │    │
│  │  • Dashboard access                                    │    │
│  │  • Inventory management                                │    │
│  │  • Order management                                    │    │
│  │  • Supplier management                                 │    │
│  │  • Inward entries                                      │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↑                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  VIEWER (Level 0)                                      │    │
│  │  • Home page only                                      │    │
│  │  • No dashboard access                                 │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Route Access Matrix

```
┌──────────────────────┬─────────┬──────┬─────────┬───────┬────────────┐
│ Route                │ Viewer  │ User │ Manager │ Admin │ SuperAdmin │
├──────────────────────┼─────────┼──────┼─────────┼───────┼────────────┤
│ /                    │   ✅    │  ✅  │   ✅    │  ✅   │     ✅     │
│ /auth                │   ✅    │  ✅  │   ✅    │  ✅   │     ✅     │
│ /dashboard           │   ❌    │  ✅  │   ✅    │  ✅   │     ✅     │
│ /dashboard/inventory │   ❌    │  ✅  │   ✅    │  ✅   │     ✅     │
│ /dashboard/orders    │   ❌    │  ✅  │   ✅    │  ✅   │     ✅     │
│ /dashboard/suppliers │   ❌    │  ✅  │   ✅    │  ✅   │     ✅     │
│ /inward              │   ❌    │  ✅  │   ✅    │  ✅   │     ✅     │
│ /dashboard/reports   │   ❌    │  ❌  │   ✅    │  ✅   │     ✅     │
│ /dashboard/warehouses│   ❌    │  ❌  │   ❌    │  ✅   │     ✅     │
│ /dashboard/settings  │   ❌    │  ❌  │   ❌    │  ✅   │     ✅     │
│ /admin               │   ❌    │  ❌  │   ❌    │  ✅   │     ✅     │
└──────────────────────┴─────────┴──────┴─────────┴───────┴────────────┘
```

## Access Denied Page Flow

```
┌─────────────────────────────────────────────────────────────────┐
│              User Attempts Unauthorized Access                   │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  Middleware Redirects to:                                        │
│  /dashboard/access-denied?path=/restricted/route                │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  Access Denied Page Renders:                                    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  🛡️  Access Restricted                                 │    │
│  │                                                         │    │
│  │  Welcome, John Doe!                                    │    │
│  │  Your current role: [Manager]                          │    │
│  │                                                         │    │
│  │  ⚠️  You don't have permission to access this page     │    │
│  │                                                         │    │
│  │  Required Access Level:                                │    │
│  │  [Admin] [Super Admin]                                 │    │
│  │                                                         │    │
│  │  Role Hierarchy:                                       │    │
│  │  Viewer → User → Manager → Admin → Super Admin        │    │
│  │                                                         │    │
│  │  [← Go Back] [Dashboard] [Home]                       │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Component Interaction

```
┌─────────────────────────────────────────────────────────────────┐
│                    Component Architecture                        │
│                                                                  │
│  lib/route-permissions.ts                                       │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  • ROUTE_PERMISSIONS (config)                          │    │
│  │  • hasRouteAccess()                                    │    │
│  │  • getRequiredRoles()                                  │    │
│  │  • formatRoleName()                                    │    │
│  │  • getRoleDescription()                                │    │
│  │  • getRoleColor()                                      │    │
│  └────────────────────────────────────────────────────────┘    │
│                            ↑                                     │
│                            │ (imports)                           │
│                            │                                     │
│  ┌─────────────────────┬──┴──────────┬────────────────────┐    │
│  │                     │             │                     │    │
│  ↓                     ↓             ↓                     ↓    │
│  middleware.ts    Page Components   AccessDenied.tsx   utils.ts│
│  • Route guard    • Secondary check • Display info    • Helpers│
└─────────────────────────────────────────────────────────────────┘
```

## Session & Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      User Login                                  │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  NextAuth.js (auth.ts)                                          │
│  • Verify credentials                                           │
│  • Fetch user from database                                     │
│  • Get user role                                                │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  JWT Token Created                                              │
│  {                                                              │
│    id: "user-id",                                              │
│    email: "user@example.com",                                  │
│    role: "manager",  ← ROLE STORED HERE                        │
│    isEmailVerified: true                                       │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  Session Object Available                                       │
│  • useSession() hook in components                             │
│  • req.auth in middleware                                      │
│  • auth() in server components                                 │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  Role-Based Access Control Applied                              │
│  • Middleware checks role                                       │
│  • Components check role                                        │
│  • Navigation filtered by role                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Adding a New Protected Route

```
Step 1: Update lib/route-permissions.ts
┌─────────────────────────────────────────────────────────────────┐
│  export const ROUTE_PERMISSIONS = [                             │
│    {                                                            │
│      path: '/dashboard/new-feature',                           │
│      allowedRoles: ['admin', 'superAdmin'],                    │
│      description: 'New feature management',                    │
│    },                                                           │
│    // ... other routes                                         │
│  ];                                                             │
└─────────────────────────────────────────────────────────────────┘
                               ↓
Step 2: Add Page-Level Check
┌─────────────────────────────────────────────────────────────────┐
│  export default function NewFeaturePage() {                     │
│    const { data: session } = useSession();                     │
│    const userRole = session?.user?.role || 'viewer';           │
│                                                                 │
│    if (!hasRouteAccess(userRole, '/dashboard/new-feature')) {  │
│      return <AccessDenied                                      │
│               restrictedPath="/dashboard/new-feature" />;      │
│    }                                                            │
│                                                                 │
│    return <div>Feature Content</div>;                          │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
                               ↓
Step 3: Update Navigation (Optional)
┌─────────────────────────────────────────────────────────────────┐
│  // In components/layout/navItems.tsx                           │
│  const systemNavItems = userRole === 'admin' ||                │
│                         userRole === 'superAdmin'               │
│    ? [                                                          │
│        {                                                        │
│          href: '/dashboard/new-feature',                       │
│          icon: FeatureIcon,                                    │
│          label: 'New Feature',                                 │
│        },                                                       │
│        // ... other items                                      │
│      ]                                                          │
│    : [];                                                        │
└─────────────────────────────────────────────────────────────────┘
                               ↓
                    ✅ Route is now protected!
```

## Legend

- ✅ = Allowed / Has Access
- ❌ = Denied / No Access
- ↑ = Inherits permissions from
- ↓ = Flow direction
- → = Progression / Relationship
