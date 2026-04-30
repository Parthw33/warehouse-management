'use client';

/**
 * Clear all data from localStorage
 * This should be called on logout to ensure user data is removed
 */
export function clearAllLocalStorage(): void {
  if (typeof window === 'undefined') return;

  try {
    // Get all keys before clearing (for logging)
    const keys = Object.keys(localStorage);
    
    // Clear all localStorage data
    localStorage.clear();
    
    console.log(`[Storage] Cleared ${keys.length} items from localStorage on logout`);
  } catch (error) {
    console.error('[Storage] Error clearing localStorage:', error);
  }
}

/**
 * Clear specific cache items (warehouse, user preferences, etc.)
 * Use this if you want selective clearing instead of full clear
 */
export function clearAppCaches(): void {
  if (typeof window === 'undefined') return;

  try {
    // Clear warehouse cache
    localStorage.removeItem('active_warehouse_cache');
    localStorage.removeItem('warehouse_cache_expiry');
    
    // Add other cache keys here as needed
    // localStorage.removeItem('user_preferences');
    // localStorage.removeItem('settings_cache');
    
    console.log('[Storage] Cleared app caches on logout');
  } catch (error) {
    console.error('[Storage] Error clearing app caches:', error);
  }
}

/**
 * Clear sessionStorage as well
 */
export function clearAllSessionStorage(): void {
  if (typeof window === 'undefined') return;

  try {
    sessionStorage.clear();
    console.log('[Storage] Cleared sessionStorage on logout');
  } catch (error) {
    console.error('[Storage] Error clearing sessionStorage:', error);
  }
}

/**
 * Complete cleanup on logout
 * Clears both localStorage and sessionStorage
 */
export function performLogoutCleanup(): void {
  clearAllLocalStorage();
  clearAllSessionStorage();
  console.log('[Storage] Complete logout cleanup performed');
}


