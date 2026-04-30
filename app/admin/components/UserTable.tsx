import { Card } from '@/components/ui/card';
import { User } from '@/types/user';
import { UserTableRow } from './UserTableRow';
import { useSession } from 'next-auth/react';

export interface UserTableProps {
  users: User[];
  selectedRoles: Record<string, string>;
  onRoleChange: (email: string, role: string) => void;
  onUpdateRole: (email: string) => void;
  isPending: boolean;
}

export function UserTable({
  users,
  selectedRoles,
  onRoleChange,
  onUpdateRole,
  isPending,
}: UserTableProps) {
  const { data: session } = useSession();
  const currentUserRole = session?.user?.role;

  const getRestrictionMessage = () => {
    if (currentUserRole === 'superAdmin') {
      return null; // No restrictions for super admin
    } else if (currentUserRole === 'admin') {
      return "Note: Admins can only modify non-admin users. Super admins have full access.";
    }
    return "Note: Only admins and super admins can modify user roles.";
  };

  const restrictionMessage = getRestrictionMessage();

  return (
    <Card>
      {restrictionMessage && (
        <div className="px-4 py-3 bg-blue-50 border-b border-blue-200">
          <p className="text-xs text-blue-700 font-medium">{restrictionMessage}</p>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Name
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell"
              >
                Email
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Role
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                New Role
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.length > 0 ? (
              users.map((user) => (
                <UserTableRow
                  key={user.id}
                  user={user}
                  selectedRole={selectedRoles[user.email]}
                  onRoleChange={onRoleChange}
                  onUpdateRole={onUpdateRole}
                  isPending={isPending}
                />
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
