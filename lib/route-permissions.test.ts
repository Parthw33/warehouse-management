import { describe, it, expect } from 'vitest';
import {
  hasRouteAccess,
  getRequiredRoles,
  getAccessRequirementDescription,
  formatRoleName,
  getRoleDescription,
  getRoleColor,
  ROLE_HIERARCHY,
} from '@/lib/route-permissions';

describe('hasRouteAccess', () => {
  it('allows admin and superAdmin to /admin', () => {
    expect(hasRouteAccess('admin', '/admin')).toBe(true);
    expect(hasRouteAccess('superAdmin', '/admin/users')).toBe(true);
  });

  it('denies manager and user from /admin', () => {
    expect(hasRouteAccess('manager', '/admin')).toBe(false);
    expect(hasRouteAccess('user', '/admin')).toBe(false);
    expect(hasRouteAccess('viewer', '/admin')).toBe(false);
  });

  it('matches more specific /dashboard routes before generic /dashboard', () => {
    expect(hasRouteAccess('viewer', '/dashboard/settings')).toBe(false);
    expect(hasRouteAccess('admin', '/dashboard/settings')).toBe(true);
    expect(hasRouteAccess('user', '/dashboard/inventory')).toBe(true);
    expect(hasRouteAccess('viewer', '/dashboard/inventory')).toBe(false);
  });

  it('allows manager on inward-entries and wage-bills', () => {
    expect(hasRouteAccess('manager', '/dashboard/inward-entries')).toBe(true);
    expect(hasRouteAccess('manager', '/dashboard/wage-bills')).toBe(true);
  });

  it('denies user from wage-bills and labors', () => {
    expect(hasRouteAccess('user', '/dashboard/wage-bills')).toBe(false);
    expect(hasRouteAccess('user', '/dashboard/labors')).toBe(false);
  });

  it('allows manager on labors', () => {
    expect(hasRouteAccess('manager', '/dashboard/labors')).toBe(true);
  });

  it('returns false for unknown paths', () => {
    expect(hasRouteAccess('admin', '/unknown-route')).toBe(false);
  });
});

describe('getRequiredRoles', () => {
  it('returns allowed roles for known paths', () => {
    expect(getRequiredRoles('/admin')).toEqual(['admin', 'superAdmin']);
    expect(getRequiredRoles('/payments')).toEqual(['admin', 'superAdmin', 'manager']);
  });

  it('returns empty array for unknown paths', () => {
    expect(getRequiredRoles('/xyz')).toEqual([]);
  });
});

describe('getAccessRequirementDescription', () => {
  it('returns description for configured routes', () => {
    expect(getAccessRequirementDescription('/admin')).toContain('User management');
  });

  it('returns fallback for unknown routes', () => {
    expect(getAccessRequirementDescription('/foo')).toBe('This resource');
  });
});

describe('formatRoleName', () => {
  it('maps known roles', () => {
    expect(formatRoleName('superAdmin')).toBe('Super Admin');
    expect(formatRoleName('viewer')).toBe('Viewer');
  });

  it('returns raw string for unknown roles', () => {
    expect(formatRoleName('custom')).toBe('custom');
  });
});

describe('getRoleDescription', () => {
  it('returns text for standard roles', () => {
    expect(getRoleDescription('admin')).toContain('Full system');
    expect(getRoleDescription('unknown')).toContain('No description');
  });
});

describe('getRoleColor', () => {
  it('returns tailwind classes for roles', () => {
    expect(getRoleColor('admin')).toContain('orange');
    expect(getRoleColor('unknown')).toContain('gray');
  });
});

describe('ROLE_HIERARCHY', () => {
  it('orders superAdmin above admin', () => {
    expect(ROLE_HIERARCHY.superAdmin).toBeGreaterThan(ROLE_HIERARCHY.admin);
    expect(ROLE_HIERARCHY.admin).toBeGreaterThan(ROLE_HIERARCHY.manager);
  });
});
