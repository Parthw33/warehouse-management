import { InlineLoader } from '@/components/ui/global-loader';
import { useCurrentUserRole } from '@/hooks/useCurrentUserRole';

interface UpdateButtonProps {
  onClick: () => void;
  disabled: boolean;
  isLoading: boolean;
  targetUserRole?: string;
  children?: React.ReactNode;
}

export function UpdateButton({
  onClick,
  disabled,
  isLoading,
  targetUserRole,
  children = 'Update',
}: UpdateButtonProps) {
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

  const isRestricted = Boolean(targetUserRole && !canModifyUser());

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
        <InlineLoader size="sm" />
      </div>
    );
  }

  if (isRestricted) {
    return <div className="text-xs text-red-600 font-medium">Restricted</div>;
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled || isRestricted}
      className={`text-white py-1.5 px-3 rounded-md w-full sm:w-auto flex items-center justify-center gap-2 ${
        disabled || isRestricted
          ? 'bg-gray-300 cursor-not-allowed'
          : 'bg-blue-600 hover:bg-blue-700'
      }`}
    >
      {isLoading ? <InlineLoader size="sm" /> : children}
    </button>
  );
}
