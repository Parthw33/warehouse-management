import { InlineLoader } from '@/components/ui/global-loader';
import { useCurrentUserRole } from '@/hooks/useCurrentUserRole';

interface RoleSelectorProps {
  value: string;
  onChange: (value: string) => void;
  targetUserRole?: string; // The role of the user being modified
  options?: { value: string; label: string }[];
}

export function RoleSelector({
  value,
  onChange,
  targetUserRole,
  options = [
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' },
    { value: 'superAdmin', label: 'Super Admin' },
    { value: 'viewer', label: 'Viewer' },
    { value: 'user', label: 'User' },
  ],
}: RoleSelectorProps) {
  // Use the shared hook for current user role (with caching)
  const { currentUserRole, loading } = useCurrentUserRole();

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

  // Filter options based on current user's role
  const getAvailableOptions = () => {
    if (isSuperAdmin(currentUserRole)) {
      // Super admins can assign any role
      return options;
    } else if (isAdmin(currentUserRole)) {
      // Admins can only assign non-admin roles
      return options.filter((option) => option.value !== 'admin' && option.value !== 'superAdmin');
    }
    // Other roles shouldn't be able to modify roles
    return [];
  };

  const availableOptions = getAvailableOptions();

  // Check if the current user can modify the target user
  const canModifyUser = () => {
    if (isSuperAdmin(currentUserRole)) {
      return true; // Super admins can modify anyone
    } else if (isAdmin(currentUserRole)) {
      // Admins can only modify non-admin users
      return !isAdmin(targetUserRole) && !isSuperAdmin(targetUserRole);
    }
    return false;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
        <InlineLoader size="sm" />
      </div>
    );
  }

  if (!canModifyUser()) {
    return <div className="text-xs text-red-600 font-medium">Cannot modify {targetUserRole}</div>;
  }

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="block w-full py-1.5 px-2 text-sm border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
    >
      {availableOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
