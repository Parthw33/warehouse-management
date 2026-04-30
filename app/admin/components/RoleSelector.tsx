import { InlineLoader } from '@/components/ui/global-loader';
import { useCurrentUserRole } from '@/hooks/useCurrentUserRole';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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

  if (availableOptions.length === 0) {
    return <div className="text-xs text-muted-foreground">No roles available</div>;
  }

  const safeValue = availableOptions.some((o) => o.value === value)
    ? value
    : availableOptions[0].value;

  return (
    <Select value={safeValue} onValueChange={onChange}>
      <SelectTrigger className="h-10 min-h-[44px] w-full min-w-[8rem] max-w-[220px] touch-manipulation sm:h-9 sm:min-h-0">
        <SelectValue placeholder="Select role" />
      </SelectTrigger>
      <SelectContent position="popper" sideOffset={4} className="z-[200] max-h-[min(60dvh,24rem)]">
        {availableOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
