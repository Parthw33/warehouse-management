'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft, ShieldAlert, UserCheck } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  formatRoleName,
  getRoleDescription,
  getRoleColor,
  getRequiredRoles,
  getAccessRequirementDescription,
} from '@/lib/route-permissions';

interface AccessDeniedProps {
  restrictedPath?: string;
}

export default function AccessDenied({ restrictedPath }: AccessDeniedProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const userRole = session?.user?.role || 'viewer';
  const userName = session?.user?.name || 'User';
  const targetPath = restrictedPath || pathname;

  // Get required roles for this route
  const requiredRoles = getRequiredRoles(targetPath);
  const accessDescription = getAccessRequirementDescription(targetPath);
  const roleColorClass = getRoleColor(userRole);

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-red-100 rounded-full w-fit">
            <ShieldAlert className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl text-gray-900">Access Restricted</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* User Info Section */}
          <div className="text-center space-y-2">
            <p className="text-gray-600">
              Welcome, <span className="font-semibold">{userName}</span>!
            </p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm text-gray-500">Your current role:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleColorClass}`}>
                {formatRoleName(userRole)}
              </span>
            </div>
            <p className="text-xs text-gray-500 italic max-w-md mx-auto">
              {getRoleDescription(userRole)}
            </p>
          </div>

          {/* Access Denied Message */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">
                  You don't have permission to access this page
                </p>
                <p className="text-xs text-red-700 mt-1">
                  {accessDescription} requires higher access privileges.
                </p>
              </div>
            </div>
          </div>

          {/* Required Roles Section */}
          {requiredRoles.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <UserCheck className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-800">Required Access Level:</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {requiredRoles.map((role) => (
                      <span
                        key={role}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(role)}`}
                      >
                        {formatRoleName(role)}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-blue-700 mt-2">
                    To access this page, please contact an administrator to update your role.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Role Hierarchy Information */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-800 mb-3">
              Role Hierarchy (Access Levels):
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-gray-600 bg-gray-100 font-medium">
                    Viewer
                  </span>
                  <span className="text-gray-500">→ View-only access</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-blue-600 bg-blue-100 font-medium">
                    User
                  </span>
                  <span className="text-gray-500">→ Standard dashboard access</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-purple-600 bg-purple-100 font-medium">
                    Manager
                  </span>
                  <span className="text-gray-500">→ Enhanced management features</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-orange-600 bg-orange-100 font-medium">
                    Admin
                  </span>
                  <span className="text-gray-500">→ Full administrative access</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-red-600 bg-red-100 font-medium">
                    Super Admin
                  </span>
                  <span className="text-gray-500">→ Complete system control</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button onClick={() => router.back()} variant="outline" className="flex-1">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
            <Button onClick={() => router.push('/dashboard')} variant="outline" className="flex-1">
              Go to Dashboard
            </Button>
            <Button onClick={() => router.push('/')} className="flex-1">
              Go to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



