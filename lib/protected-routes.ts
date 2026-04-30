/**
 * Path prefixes that require an authenticated session.
 * Used by middleware; keep definitions in one place for tests and runtime.
 */
export const PROTECTED_ROUTE_PREFIXES = [
  '/dashboard',
  '/admin',
  '/inward',
  '/outward',
  '/sample',
  '/billing',
  '/payments',
] as const;

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}
