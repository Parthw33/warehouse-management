import { User } from '@/types/user';
import { RoleBadge } from './RoleBadge';
import { RoleSelector } from './RoleSelector';
import { UpdateButton } from './UpdateButton';

interface UserTableRowProps {
  user: User;
  selectedRole: string;
  onRoleChange: (email: string, role: string) => void;
  onUpdateRole: (email: string) => void;
  isPending: boolean;
}

export function UserTableRow({
  user,
  selectedRole,
  onRoleChange,
  onUpdateRole,
  isPending,
}: UserTableRowProps) {
  return (
    <tr key={user.id} className="hover:bg-gray-50">
      <td className="px-4 py-4">
        <div className="text-sm font-medium text-gray-900 truncate">{user.name || 'N/A'}</div>
        <div className="text-xs text-gray-500 mt-1 sm:hidden truncate">{user.email}</div>
      </td>
      <td className="px-4 py-4 hidden sm:table-cell">
        <div className="text-sm text-gray-500 truncate">{user.email}</div>
      </td>
      <td className="px-4 py-4">
        <RoleBadge role={user.role} />
      </td>
      <td className="px-4 py-4">
        <RoleSelector 
          value={selectedRole} 
          onChange={(role) => onRoleChange(user.email, role)}
          targetUserRole={user.role}
        />
      </td>
      <td className="px-4 py-4 text-sm">
        <UpdateButton
          onClick={() => onUpdateRole(user.email)}
          disabled={user.role === selectedRole || isPending}
          isLoading={isPending}
          targetUserRole={user.role}
        />
      </td>
    </tr>
  );
}
