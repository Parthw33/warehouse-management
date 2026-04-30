'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getWarehouseWithCache,
  invalidateWarehouseCache,
  type CachedWarehouse,
} from '@/lib/warehouseCache';

interface UseWarehouseReturn {
  warehouse: CachedWarehouse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  invalidate: () => void;
  fromCache: boolean;
}

/**
 * Custom hook to access warehouse data with automatic caching
 * 
 * @example
 * ```tsx
 * const { warehouse, loading, error, refresh } = useWarehouse();
 * 
 * if (loading) return <div>Loading...</div>;
 * if (error) return <div>Error: {error}</div>;
 * 
 * return <div>{warehouse?.name}</div>;
 * ```
 */
export function useWarehouse(autoLoad = true): UseWarehouseReturn {
  const [warehouse, setWarehouse] = useState<CachedWarehouse | null>(null);
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  const loadWarehouse = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);

    try {
      const result = await getWarehouseWithCache(forceRefresh);

      if (result.success && result.warehouse) {
        setWarehouse(result.warehouse);
        setFromCache(result.fromCache || false);
        setError(null);
      } else {
        setError(result.error || 'Failed to load warehouse');
        setWarehouse(null);
      }
    } catch (err) {
      console.error('Error loading warehouse:', err);
      setError('Failed to load warehouse');
      setWarehouse(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await loadWarehouse(true);
  }, [loadWarehouse]);

  const invalidate = useCallback(() => {
    invalidateWarehouseCache();
    setWarehouse(null);
    setFromCache(false);
  }, []);

  useEffect(() => {
    if (autoLoad) {
      loadWarehouse(false);
    }
  }, [autoLoad, loadWarehouse]);

  return {
    warehouse,
    loading,
    error,
    refresh,
    invalidate,
    fromCache,
  };
}


