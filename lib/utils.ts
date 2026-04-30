import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Role validation utilities
export const VALID_ROLES = ['admin', 'superAdmin', 'manager', 'user', 'viewer'] as const;
export type UserRole = typeof VALID_ROLES[number];

export function isValidRole(role: string): role is UserRole {
  return VALID_ROLES.includes(role as UserRole);
}

export function getDefaultRole(): UserRole {
  return 'viewer';
}

/**
 * Check if user has basic dashboard access
 * Users with user, manager, admin, or superAdmin roles can access the dashboard
 */
export function hasDashboardAccess(role: string): boolean {
  return ['admin', 'manager', 'superAdmin', 'user'].includes(role);
}

/**
 * Check if user has admin-level access
 * Only admin and superAdmin roles have admin access
 */
export function hasAdminAccess(role: string): boolean {
  return role === 'admin' || role === 'superAdmin';
}

/**
 * Check if user has manager-level access or higher
 * Manager, admin, and superAdmin roles have manager access
 */
export function hasManagerAccess(role: string): boolean {
  return role === 'admin' || role === 'superAdmin' || role === 'manager';
}

/**
 * Format role name for display
 * @deprecated Use formatRoleName from @/lib/route-permissions instead for consistency
 */
export function formatRole(role: string): string {
  const roleMap: { [key: string]: string } = {
    admin: 'Admin',
    manager: 'Manager',
    superAdmin: 'Super Admin',
    user: 'User',
    viewer: 'Viewer',
    default: 'Default User'
  };
  return roleMap[role] || role;
}

// Utility function to handle server action calls with retry logic
export async function callServerAction<T>(
  action: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await action();
    } catch (error: any) {
      lastError = error;
      
      // If it's a server action hash mismatch error, retry
      if (error.message?.includes('Failed to find Server Action') || 
          error.message?.includes('server action')) {
        if (attempt < maxRetries) {
          console.warn(`Server action attempt ${attempt} failed, retrying...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
      
      // For other errors, don't retry
      throw error;
    }
  }
  
  throw lastError || new Error('Server action failed after all retries');
}

// Utility function to prevent form submissions to wrong routes
export function preventFormSubmissionToWrongRoute(e: React.FormEvent<HTMLFormElement>) {
  const form = e.currentTarget;
  const action = form.getAttribute('action');
  
  // If form has no action or action is current page, prevent default
  if (!action || action === '#' || action === window.location.pathname) {
    e.preventDefault();
    console.warn('Form submission prevented to avoid wrong route');
    return false;
  }
  
  return true;
}

// Utility function to handle automatic session refresh
export async function refreshSessionAfterRoleUpdate(email: string, currentUserEmail: string) {
  if (email === currentUserEmail) {
    // If the updated user is the current user, refresh the session
    try {
      // Force a session refresh by reloading the page
      // This ensures the updated role is reflected immediately
      window.location.reload();
      return true;
    } catch (error) {
      console.error('Error refreshing session:', error);
      return false;
    }
  }
  return false;
}

// More aggressive session refresh that forces complete session update
export async function forceSessionRefresh() {
  try {
    // Clear any cached session data
    if (typeof window !== 'undefined') {
      // Clear localStorage session data
      localStorage.removeItem('next-auth.session-token');
      localStorage.removeItem('next-auth.csrf-token');
      sessionStorage.removeItem('next-auth.session-token');
      sessionStorage.removeItem('next-auth.csrf-token');
    }
    
    // Force a complete page reload to refresh the session
    window.location.reload();
    return true;
  } catch (error) {
    console.error('Error forcing session refresh:', error);
    return false;
  }
}
