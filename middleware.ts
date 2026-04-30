import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { authConfig } from './auth.config';
import { hasDashboardAccess } from '@/lib/utils';
import { hasRouteAccess } from '@/lib/route-permissions';

const { auth } = NextAuth(authConfig);

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/admin',
  '/inward',
  '/outward',
  '/sample',
  '/billing',
  '/payments',
];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role;
  const pathname = nextUrl.pathname;

  if (isLoggedIn && pathname.startsWith('/auth')) {
    const target = hasDashboardAccess(userRole || '') ? '/dashboard' : '/';
    return NextResponse.redirect(new URL(target, nextUrl));
  }

  if (!isLoggedIn && isProtectedRoute(pathname)) {
    const callbackUrl = encodeURIComponent(pathname);
    return NextResponse.redirect(new URL(`/auth?callbackUrl=${callbackUrl}`, nextUrl));
  }

  if (isLoggedIn && userRole && isProtectedRoute(pathname)) {
    if (!hasRouteAccess(userRole, pathname)) {
      if (userRole === 'viewer') {
        return NextResponse.redirect(new URL('/', nextUrl));
      }
      const restrictedPath = encodeURIComponent(pathname);
      return NextResponse.redirect(
        new URL(`/dashboard/access-denied?path=${restrictedPath}`, nextUrl)
      );
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|robots.txt|icons/.*|offline.html).*)',
  ],
};
