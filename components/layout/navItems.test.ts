import { describe, it, expect } from 'vitest';
import { createNavigationConfig } from '@/components/layout/navItems';

describe('createNavigationConfig', () => {
  const t = {};

  it('includes Users & Roles for admin in system nav', () => {
    const { systemNavItems } = createNavigationConfig(t, 'admin');
    const hrefs = systemNavItems.map((i) => i.href);
    expect(hrefs).toContain('/admin');
    expect(hrefs).toContain('/dashboard/warehouses');
  });

  it('includes Users & Roles for superAdmin', () => {
    const { systemNavItems } = createNavigationConfig(t, 'superAdmin');
    expect(systemNavItems.some((i) => i.href === '/admin')).toBe(true);
  });

  it('excludes admin-only system links for manager', () => {
    const { systemNavItems } = createNavigationConfig(t, 'manager');
    expect(systemNavItems.some((i) => i.href === '/admin')).toBe(false);
    expect(systemNavItems.some((i) => i.href === '/dashboard/inward-entries')).toBe(true);
  });

  it('includes wage bills for manager in main nav', () => {
    const { navItems } = createNavigationConfig(t, 'manager');
    expect(navItems.some((i) => i.href === '/dashboard/wage-bills')).toBe(true);
  });

  it('does not include wage bills for plain user in main nav', () => {
    const { navItems } = createNavigationConfig(t, 'user');
    expect(navItems.some((i) => i.href === '/dashboard/wage-bills')).toBe(false);
  });

  it('flattens search items with child routes', () => {
    const { searchItems } = createNavigationConfig(t, 'admin');
    const inwardChild = searchItems.find((s) => s.href === '/inward');
    expect(inwardChild).toBeDefined();
    expect(inwardChild?.category).toBe('Inventory');
  });
});
