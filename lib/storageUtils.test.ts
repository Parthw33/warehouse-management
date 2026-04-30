import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  clearAllLocalStorage,
  clearAppCaches,
  clearAllSessionStorage,
  performLogoutCleanup,
} from '@/lib/storageUtils';

describe('storageUtils', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('clearAllLocalStorage removes all keys', () => {
    localStorage.setItem('a', '1');
    localStorage.setItem('b', '2');
    clearAllLocalStorage();
    expect(localStorage.length).toBe(0);
  });

  it('clearAppCaches removes warehouse keys only', () => {
    localStorage.setItem('active_warehouse_cache', '{}');
    localStorage.setItem('warehouse_cache_expiry', '123');
    localStorage.setItem('keep_me', 'x');
    clearAppCaches();
    expect(localStorage.getItem('active_warehouse_cache')).toBeNull();
    expect(localStorage.getItem('warehouse_cache_expiry')).toBeNull();
    expect(localStorage.getItem('keep_me')).toBe('x');
  });

  it('clearAllSessionStorage clears sessionStorage', () => {
    sessionStorage.setItem('s', '1');
    clearAllSessionStorage();
    expect(sessionStorage.length).toBe(0);
  });

  it('performLogoutCleanup clears both storages', () => {
    localStorage.setItem('x', '1');
    sessionStorage.setItem('y', '2');
    performLogoutCleanup();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
