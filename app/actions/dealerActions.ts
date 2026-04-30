'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

export async function createDealer(data: {
  name: string;
  mobile: string;
  address?: string;
  gst?: string;
  email?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: 'Unauthorized' };
    }

    const { name, mobile, address, gst, email } = data;

    if (!name || !mobile) {
      return { error: 'Name and mobile are required' };
    }

    // Check for existing dealer
    const existingDealer = await prisma.dealer.findFirst({
      where: {
        OR: [
          { name: { equals: name, mode: 'insensitive' } },
          ...(gst ? [{ gst: gst }] : []),
        ],
      },
    });

    if (existingDealer) {
      return { error: 'Dealer with this name or GST already exists' };
    }

    const dealer = await prisma.dealer.create({
      data: {
        name,
        mobile,
        address: address || null,
        gst: gst || null,
        email: email || null,
      },
    });

    revalidatePath('/outward');
    return { success: true, dealer };
  } catch (error: any) {
    console.error('Error creating dealer:', error);
    return { error: error.message || 'Failed to create dealer' };
  }
}

export async function getDealers(search?: string) {
  try {
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { mobile: { contains: search, mode: 'insensitive' as const } },
            { gst: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const dealers = await prisma.dealer.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return { success: true, dealers };
  } catch (error: any) {
    console.error('Error fetching dealers:', error);
    return { error: error.message || 'Failed to fetch dealers', dealers: [] };
  }
}

export async function searchDealers(query: string) {
  return getDealers(query);
}

export async function getDealerById(id: string) {
  try {
    const dealer = await prisma.dealer.findUnique({
      where: { id },
    });

    if (!dealer) {
      return { error: 'Dealer not found' };
    }

    return { success: true, dealer };
  } catch (error: any) {
    console.error('Error fetching dealer:', error);
    return { error: error.message || 'Failed to fetch dealer' };
  }
}

export async function updateDealer(id: string, data: {
  name: string;
  mobile: string;
  address?: string;
  gst?: string;
  email?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: 'Unauthorized' };
    }

    const { name, mobile, address, gst, email } = data;

    if (!name || !mobile) {
      return { error: 'Name and mobile are required' };
    }

    // Check for existing dealer with same name/gst (excluding current)
    const existingDealer = await prisma.dealer.findFirst({
      where: {
        AND: [
          { id: { not: id } },
          {
            OR: [
              { name: { equals: name, mode: 'insensitive' } },
              ...(gst ? [{ gst: gst }] : []),
            ],
          },
        ],
      },
    });

    if (existingDealer) {
      return { error: 'Another dealer with this name or GST already exists' };
    }

    const dealer = await prisma.dealer.update({
      where: { id },
      data: {
        name,
        mobile,
        address: address || null,
        gst: gst || null,
        email: email || null,
      },
    });

    revalidatePath('/outward');
    return { success: true, dealer };
  } catch (error: any) {
    console.error('Error updating dealer:', error);
    return { error: error.message || 'Failed to update dealer' };
  }
}

export async function deleteDealer(id: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: 'Unauthorized' };
    }

    // Check for associated outward entries
    const associatedOutwards = await prisma.outwardEntry.count({
      where: { dealerId: id },
    });

    if (associatedOutwards > 0) {
      return {
        error: `Cannot delete dealer. ${associatedOutwards} outward entries are associated.`,
      };
    }

    await prisma.dealer.delete({
      where: { id },
    });

    revalidatePath('/outward');
    return { success: true, message: 'Dealer deleted successfully' };
  } catch (error: any) {
    console.error('Error deleting dealer:', error);
    return { error: error.message || 'Failed to delete dealer' };
  }
}
