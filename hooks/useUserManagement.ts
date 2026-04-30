import { useState, useEffect, useTransition } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { getUsers, updateUserRole, User } from '@/app/actions/userActions';
import { forceSessionRefresh } from '@/lib/utils';
import { useLoading } from '@/contexts/LoadingContext';
import { useCurrentUserRole, clearRoleCache } from './useCurrentUserRole';

// Helper function to check if user is superAdmin (case insensitive)
const isSuperAdmin = (role: string | null | undefined) => {
  if (!role) return false;
  return role === 'superAdmin' || role.toLowerCase() === 'superadmin';
};

// Helper function to check if user is admin (case insensitive)
const isAdmin = (role: string | null | undefined) => {
  if (!role) return false;
  return role === 'admin' || role.toLowerCase() === 'admin';
};

export function useUserManagement() {
  const { data: session, status, update: updateSession } = useSession();
  const router = useRouter();
  const { showLoader, hideLoader } = useLoading();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  // Use the shared hook for current user role (with caching)
  const { currentUserRole, loading: roleLoading } = useCurrentUserRole();

  useEffect(() => {
    if (status === 'loading' || roleLoading) {
      return;
    }

    if (status === 'unauthenticated' || !session) {
      toast.error('Please login to access this page');
      router.push('/');
      return;
    }

    // Check if we have the database role loaded
    if (currentUserRole === null) {
      return; // Wait for role to be loaded
    }

    if (!isAdmin(currentUserRole) && !isSuperAdmin(currentUserRole)) {
      toast.error('You do not have permission to access this page');
      router.push('/');
      return;
    }

    fetchUsers();
  }, [status, session, currentUserRole, roleLoading, router]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      showLoader('Loading users...');
      const result = await getUsers();
      setUsers(result.users);

      const initialRoles: Record<string, string> = {};
      result.users.forEach((user: User) => {
        initialRoles[user.email] = user.role;
      });
      setSelectedRole(initialRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to load users');
    } finally {
      setLoading(false);
      hideLoader();
    }
  };

  const handleRoleChange = (email: string, role: string) => {
    setSelectedRole((prev) => ({
      ...prev,
      [email]: role,
    }));
  };

  const handleUpdateRole = async (email: string) => {
    const formData = new FormData();
    formData.append('email', email);
    formData.append('role', selectedRole[email]);

    startTransition(async () => {
      try {
        showLoader('Updating user role...');
        await updateUserRole(formData);
        toast.success(`Updated ${email}'s role to ${selectedRole[email]}`);
        fetchUsers();

        // If the updated user is the current user, refresh their session
        if (session?.user?.email === email) {
          try {
            // Clear the role cache first
            clearRoleCache();

            // Call the session refresh API
            const response = await fetch('/api/auth/refresh-session', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
            });

            if (response.ok) {
              const data = await response.json();
              if (data.success) {
                // Update the session with new role data
                await updateSession({
                  ...session,
                  user: {
                    ...session.user,
                    role: data.user.role,
                  },
                });
                toast.success('Your session has been updated with the new role!');

                // Force a router refresh to update the UI
                router.refresh();
              }
            } else {
              throw new Error('Failed to refresh session');
            }
          } catch (sessionError) {
            console.error('Error updating session:', sessionError);
            // Fallback: force complete session refresh
            toast.success('Forcing session refresh to update your role...');
            await forceSessionRefresh();
          }
        }
      } catch (error) {
        console.error('Error updating role:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to update role';

        // Show specific error messages for role restrictions
        if (errorMessage.includes('Admins cannot modify other admins')) {
          toast.error('Permission denied: Admins cannot modify other admins or super admins');
        } else if (errorMessage.includes('Admins cannot promote users')) {
          toast.error(
            'Permission denied: Admins cannot promote users to admin or super admin roles'
          );
        } else {
          toast.error(errorMessage);
        }
      } finally {
        hideLoader();
      }
    });
  };

  return {
    session,
    status,
    users,
    loading,
    selectedRole,
    isPending,
    currentUserRole,
    handleRoleChange,
    handleUpdateRole,
    fetchUsers,
  };
}
