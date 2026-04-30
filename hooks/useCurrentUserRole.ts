import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

// In-memory cache for the current user's role
let roleCache: { email: string; role: string; timestamp: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Track ongoing fetch to prevent duplicate requests
let ongoingFetch: Promise<string | null> | null = null;

/**
 * Custom hook to get the current user's role from the database
 * with intelligent caching to prevent duplicate API calls
 */
export function useCurrentUserRole() {
  const { data: session } = useSession();
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserRole = async () => {
      const email = session?.user?.email;

      if (!email) {
        setCurrentUserRole(null);
        setLoading(false);
        return;
      }

      // Check if we have a valid cache for this user
      if (roleCache?.email === email) {
        const now = Date.now();
        if (now - roleCache.timestamp < CACHE_DURATION) {
          setCurrentUserRole(roleCache.role);
          setLoading(false);
          return;
        }
      }

      // If there's already an ongoing fetch, wait for it
      if (ongoingFetch) {
        try {
          const role = await ongoingFetch;
          setCurrentUserRole(role);
          setLoading(false);
          return;
        } catch (err) {
          // Continue to fetch if the ongoing request failed
        }
      }

      // Start a new fetch
      setLoading(true);
      ongoingFetch = (async () => {
        try {
          const response = await fetch('/api/user/current-role', {
            // Add cache control to leverage browser caching
            headers: {
              'Cache-Control': 'max-age=300', // 5 minutes
            },
          });

          if (response.ok) {
            const data = await response.json();
            const role = data.role;

            // Update cache
            roleCache = {
              email,
              role,
              timestamp: Date.now(),
            };

            setCurrentUserRole(role);
            setError(null);
            return role;
          } else {
            console.error('Failed to fetch user role');
            const fallbackRole = session?.user?.role || null;
            setCurrentUserRole(fallbackRole);
            setError('Failed to fetch user role');
            return fallbackRole;
          }
        } catch (err) {
          console.error('Error fetching user role:', err);
          const fallbackRole = session?.user?.role || null;
          setCurrentUserRole(fallbackRole);
          setError(err instanceof Error ? err.message : 'Unknown error');
          return fallbackRole;
        } finally {
          setLoading(false);
          ongoingFetch = null;
        }
      })();

      try {
        await ongoingFetch;
      } catch (err) {
        // Error already handled above
      }
    };

    fetchUserRole();
  }, [session?.user?.email, session?.user?.role]);

  return {
    currentUserRole,
    loading,
    error,
  };
}

/**
 * Helper function to manually clear the role cache
 * Useful when a role is updated and needs to be refreshed
 */
export function clearRoleCache() {
  roleCache = null;
}



