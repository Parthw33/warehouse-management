'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function getCurrentUserRole() {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { role: null, error: 'Not authenticated' };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    return { role: user?.role || 'viewer' };
  } catch (error: any) {
    console.error('Error fetching user role:', error);
    return { role: 'viewer', error: error.message };
  }
}

export async function getCurrentUser() {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { user: null, error: 'Not authenticated' };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        preferredLanguage: true,
        isEmailVerified: true,
      },
    });

    return { user };
  } catch (error: any) {
    console.error('Error fetching current user:', error);
    return { user: null, error: error.message };
  }
}

export async function updateUserLanguage(language: string) {
  try {
    const session = await auth();
    
    if (!session?.user?.email) {
      return { error: 'Not authenticated' };
    }

    await prisma.user.update({
      where: { email: session.user.email },
      data: { preferredLanguage: language },
    });

    return { success: true, message: 'Language updated successfully' };
  } catch (error: any) {
    console.error('Error updating language:', error);
    return { error: error.message || 'Failed to update language' };
  }
}




