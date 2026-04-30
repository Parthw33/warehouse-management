'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';
import { VALID_ROLES, isValidRole } from '@/lib/utils';

export interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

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

// Function to get current user's actual role from database
export async function getCurrentUserRole() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true, email: true }
    });

    return user?.role || null;
  } catch (error) {
    console.error('Error getting current user role:', error);
    return null;
  }
}

export async function getUsers() {
  try {
    // Check if the current user is authenticated and is an admin or superAdmin
    const session = await auth();
    if (!session) {
      throw new Error('Unauthorized: Authentication required');
    }

    // Get current user's actual role from database
    const currentUserRole = await getCurrentUserRole();
    if (!isAdmin(currentUserRole) && !isSuperAdmin(currentUserRole)) {
      throw new Error('Unauthorized: Admin or SuperAdmin access required');
    }

    // Fetch all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        email: 'asc',
      },
    });

    // Ensure email is not null for our interface
    const typedUsers: User[] = users.map((user:any) => ({
      ...user,
      email: user.email || '',
    }));

    return { users: typedUsers };
  } catch (error) {
    console.error('Error fetching users:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to fetch users');
  }
}

export async function updateUserRole(formData: FormData) {
  try {
    // Check if the current user is authenticated and is an admin or superAdmin
    const session = await auth();
    if (!session || (!isAdmin(session.user.role) && !isSuperAdmin(session.user.role))) {
      throw new Error('Unauthorized: Admin or SuperAdmin access required');
    }

    // Parse the form data
    const email = formData.get('email') as string;
    const role = formData.get('role') as string;

    if (!email || !role) {
      throw new Error('Email and role are required');
    }

    // Validate role
    if (!isValidRole(role)) {
      throw new Error(`Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`);
    }

    // Get the target user's current role
    const targetUser = await prisma.user.findUnique({
      where: { email },
      select: { role: true, email: true },
    });

    if (!targetUser) {
      throw new Error('User not found');
    }

    // Get current user's actual role from database
    const currentUserRole = await getCurrentUserRole();

    // Role-based restrictions
    if (isAdmin(currentUserRole)) {
      // Admins can only change non-admin roles
      if (isAdmin(targetUser.role) || isSuperAdmin(targetUser.role)) {
        throw new Error('Admins cannot modify other admins or super admins. Only super admins have this permission.');
      }
      
      // Admins cannot promote users to admin or superAdmin
      if (isAdmin(role) || isSuperAdmin(role)) {
        throw new Error('Admins cannot promote users to admin or super admin roles. Only super admins have this permission.');
      }
    } else if (isSuperAdmin(currentUserRole)) {
      // Super admins can modify any role - no restrictions needed
      // This allows superAdmin to edit any user including other superAdmins
    } else {
      // Other roles cannot modify user roles
      throw new Error('Unauthorized: Only admins and super admins can modify user roles.');
    }

    // Update the user's role
    const updatedUser = await prisma.user.update({
      where: { email },
      data: { role },
      select: { email: true, role: true },
    });

    // Revalidate all relevant paths
    revalidatePath('/admin/manage-users');
    revalidatePath('/dashboard');
    revalidatePath('/');
    revalidatePath('/admin');

    return {
      success: true,
      message: `User ${email} role updated to ${role}`,
      user: updatedUser,
      shouldRefreshSession: true,
      updatedEmail: email, // Include the email for session refresh
    };
  } catch (error) {
    console.error('Error updating user role:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to update user role');
  }
}

export async function updateUserLanguage(preferredLanguage: string) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      throw new Error('Not authenticated');
    }

    if (!preferredLanguage) {
      throw new Error('No language provided');
    }

    // Update the user's preferredLanguage in the database
    await prisma.user.update({
      where: { id: session.user.id },
      data: { preferredLanguage },
    });

    return { success: true, preferredLanguage };
  } catch (error) {
    console.error('Error updating user language:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to update user language');
  }
}

export async function updateUserRoleById(userId: string, newRole: string) {
  try {
    // Check if the current user is authenticated and is an admin or superAdmin
    const session = await auth();
    if (!session) {
      throw new Error('Unauthorized: Authentication required');
    }

    // Get current user's actual role from database
    const currentUserRole = await getCurrentUserRole();
    if (!isAdmin(currentUserRole) && !isSuperAdmin(currentUserRole)) {
      throw new Error('Unauthorized: Admin or SuperAdmin access required');
    }

    // Validate role
    if (!isValidRole(newRole)) {
      throw new Error(`Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`);
    }

    // Update the user's role
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
      select: { id: true, email: true, role: true },
    });

    // Revalidate the manage users page
    revalidatePath('/admin');

    return {
      success: true,
      message: `User role updated to ${newRole}`,
      user: updatedUser,
    };
  } catch (error) {
    console.error('Error updating user role:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to update user role');
  }
}

export async function ensureDefaultRole(email: string) {
  try {
    // Update user to have viewer role if they don't have a valid role
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, role: true },
    });

    if (user && (!user.role || user.role === 'default')) {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: 'viewer' },
      });
    }

    return { success: true };
  } catch (error) {
    console.error('Error ensuring default role:', error);
    return { success: false, error: 'Failed to set default role' };
  }
}

export async function refreshUserSession(email: string) {
  try {
    // Get the updated user data
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        isEmailVerified: true,
        preferredLanguage: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        isEmailVerified: user.isEmailVerified,
        preferredLanguage: user.preferredLanguage,
      },
    };
  } catch (error) {
    console.error('Error refreshing user session:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to refresh session');
  }
}

export async function updateSessionWithNewRole(email: string) {
  try {
    // Get the updated user data
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        isEmailVerified: true,
        preferredLanguage: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Return the updated user data for session update
    return {
      success: true,
      updatedUser: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        isEmailVerified: user.isEmailVerified,
        preferredLanguage: user.preferredLanguage,
      },
    };
  } catch (error) {
    console.error('Error updating session with new role:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to update session');
  }
}
