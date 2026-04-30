import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  getCachedWarehouse,
  setCachedWarehouse,
  clearWarehouseCache,
  getWarehouseWithCache,
  type CachedWarehouse,
} from '@/lib/warehouseCache';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';

vi.mock('@/app/actions/warehouseActions', () => ({
  getActiveWarehouse: vi.fn(),
}));

const mockGetActiveWarehouse = vi.mocked(getActiveWarehouse);

function sampleWarehouse(overrides: Partial<CachedWarehouse> = {}): CachedWarehouse {
  const now = new Date();
  return {
    id: 'wh-1',
    name: 'Main DC',
    location: null,
    gstin: null,
    registrationNumber: null,
    contactNumber: null,
    capacity: 100,
    description: null,
    isActive: true,
    chambers: null,
    managerId: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('warehouseCache localStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetActiveWarehouse.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when cache is empty', () => {
    expect(getCachedWarehouse()).toBeNull();
  });

  it('round-trips warehouse through cache before expiry', () => {
    const w = sampleWarehouse();
    setCachedWarehouse(w);
    const read = getCachedWarehouse();
    expect(read).not.toBeNull();
    expect(read?.id).toBe(w.id);
    expect(read?.name).toBe(w.name);
  });

  it('returns null and clears when expiry is in the past', () => {
    const w = sampleWarehouse();
    setCachedWarehouse(w);
    localStorage.setItem('warehouse_cache_expiry', String(Date.now() - 1000));
    expect(getCachedWarehouse()).toBeNull();
    expect(localStorage.getItem('active_warehouse_cache')).toBeNull();
  });

  it('getWarehouseWithCache returns cached value without calling server', async () => {
    const w = sampleWarehouse();
    setCachedWarehouse(w);
    const result = await getWarehouseWithCache(false);
    expect(result.success).toBe(true);
    expect(result.fromCache).toBe(true);
    expect(result.warehouse?.id).toBe(w.id);
    expect(mockGetActiveWarehouse).not.toHaveBeenCalled();
  });

  it('getWarehouseWithCache fetches on miss and stores cache', async () => {
    const w = sampleWarehouse({ name: 'Remote' });
    mockGetActiveWarehouse.mockResolvedValue({
      success: true,
      warehouse: w,
    });

    const result = await getWarehouseWithCache(false);
    expect(mockGetActiveWarehouse).toHaveBeenCalledTimes(1);
    expect(result.success).toBe(true);
    expect(result.fromCache).toBe(false);
    expect(getCachedWarehouse()?.name).toBe('Remote');
  });

  it('clearWarehouseCache removes keys', () => {
    setCachedWarehouse(sampleWarehouse());
    clearWarehouseCache();
    expect(getCachedWarehouse()).toBeNull();
  });
});
