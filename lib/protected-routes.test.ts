import { describe, it, expect } from 'vitest';
import { isProtectedRoute, PROTECTED_ROUTE_PREFIXES } from '@/lib/protected-routes';

describe('PROTECTED_ROUTE_PREFIXES', () => {
  it('includes dashboard and admin areas', () => {
    expect(PROTECTED_ROUTE_PREFIXES).toContain('/dashboard');
    expect(PROTECTED_ROUTE_PREFIXES).toContain('/admin');
    expect(PROTECTED_ROUTE_PREFIXES).toContain('/billing');
    expect(PROTECTED_ROUTE_PREFIXES).toContain('/payments');
  });
});

describe('isProtectedRoute', () => {
  it('returns true for paths under protected prefixes', () => {
    expect(isProtectedRoute('/dashboard')).toBe(true);
    expect(isProtectedRoute('/dashboard/inventory')).toBe(true);
    expect(isProtectedRoute('/admin')).toBe(true);
    expect(isProtectedRoute('/inward')).toBe(true);
    expect(isProtectedRoute('/outward')).toBe(true);
    expect(isProtectedRoute('/sample/inward')).toBe(true);
    expect(isProtectedRoute('/billing/INV-1')).toBe(true);
    expect(isProtectedRoute('/payments')).toBe(true);
  });

  it('returns false for public routes', () => {
    expect(isProtectedRoute('/')).toBe(false);
    expect(isProtectedRoute('/auth')).toBe(false);
    expect(isProtectedRoute('/api/auth/signin')).toBe(false);
  });

  it('returns false for routes outside configured prefixes', () => {
    expect(isProtectedRoute('/marketing/page')).toBe(false);
  });
});
