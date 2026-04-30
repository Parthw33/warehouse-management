'use client';

import { getActiveWarehouse } from '@/app/actions/warehouseActions';

const WAREHOUSE_CACHE_KEY = 'active_warehouse_cache';
const CACHE_EXPIRY_KEY = 'warehouse_cache_expiry';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

export interface CachedWarehouse {
  id: string;
  name: string;
  location: string | null;
  gstin: string | null;
  registrationNumber: string | null;
  contactNumber: string | null;
  capacity: number | null;
  description: string | null;
  isActive: boolean;
  chambers: any;
  managerId: string | null;
  manager?: {
    id: string;
    name: string;
    email: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Get cached warehouse data from localStorage
 */
export function getCachedWarehouse(): CachedWarehouse | null {
  if (typeof window === 'undefined') return null;

  try {
    const cached = localStorage.getItem(WAREHOUSE_CACHE_KEY);
    const expiry = localStorage.getItem(CACHE_EXPIRY_KEY);

    if (!cached || !expiry) {
      return null;
    }

    // Check if cache has expired
    const expiryTime = Number.parseInt(expiry, 10);
    if (Date.now() > expiryTime) {
      clearWarehouseCache();
      return null;
    }

    return JSON.parse(cached) as CachedWarehouse;
  } catch (error) {
    console.error('Error reading warehouse cache:', error);
    clearWarehouseCache();
    return null;
  }
}

/**
 * Set warehouse data in localStorage cache
 */
export function setCachedWarehouse(warehouse: CachedWarehouse): void {
  if (typeof window === 'undefined') return;

  try {
    const expiryTime = Date.now() + CACHE_DURATION;
    localStorage.setItem(WAREHOUSE_CACHE_KEY, JSON.stringify(warehouse));
    localStorage.setItem(CACHE_EXPIRY_KEY, expiryTime.toString());
  } catch (error) {
    console.error('Error setting warehouse cache:', error);
  }
}

/**
 * Clear warehouse cache from localStorage
 */
export function clearWarehouseCache(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(WAREHOUSE_CACHE_KEY);
    localStorage.removeItem(CACHE_EXPIRY_KEY);
  } catch (error) {
    console.error('Error clearing warehouse cache:', error);
  }
}

/**
 * Get warehouse data with smart caching
 * - First checks localStorage cache
 * - If cache miss or expired, fetches from server
 * - Stores fresh data in cache
 */
export async function getWarehouseWithCache(forceRefresh = false): Promise<{
  success: boolean;
  warehouse?: CachedWarehouse;
  error?: string;
  fromCache?: boolean;
}> {
  // Check cache first (unless force refresh)
  if (!forceRefresh) {
    const cached = getCachedWarehouse();
    if (cached) {
      return { success: true, warehouse: cached, fromCache: true };
    }
  }

  // Fetch from server
  try {
    const result = await getActiveWarehouse();

    if (result.success && result.warehouse) {
      const warehouse = result.warehouse as CachedWarehouse;
      setCachedWarehouse(warehouse);
      return { success: true, warehouse, fromCache: false };
    }

    return { success: false, error: result.error || 'Failed to fetch warehouse' };
  } catch (error) {
    console.error('Error fetching warehouse:', error);
    return { success: false, error: 'Failed to fetch warehouse' };
  }
}

/**
 * Invalidate cache when warehouse data is updated
 * Call this after creating, updating, or deleting warehouse
 */
export function invalidateWarehouseCache(): void {
  clearWarehouseCache();
}


