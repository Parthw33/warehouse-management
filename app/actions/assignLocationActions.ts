'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

export async function assignLocation(data: {
  invoiceNumber: string;
  floor: string;
  chamber: string;
  row: string;
  column: string;
}) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { error: 'Unauthorized' };
    }

    const { invoiceNumber, floor, chamber, row, column } = data;

    if (!invoiceNumber || !floor || !chamber || !row || !column) {
      return { error: 'All location fields are required' };
    }

    // Check if location already exists
    const existingLocation = await prisma.inwardLocation.findFirst({
      where: { floor, chamber, row, column },
    });

    if (existingLocation) {
      return { error: 'This location is already occupied' };
    }

    // Find inward item by invoice number
    const inwardItem = await prisma.inwardItem.findFirst({
      where: {
        inwardEntry: {
          invoiceNumber,
        },
      },
      include: {
        inwardEntry: {
          select: {
            id: true,
            invoiceNumber: true,
          },
        },
      },
    });

    if (!inwardItem) {
      return { error: 'No inward item found for this invoice number' };
    }

    // Check if item already has a location
    const existingItemLocation = await prisma.inwardLocation.findFirst({
      where: { inwardItemId: inwardItem.id },
    });

    if (existingItemLocation) {
      return { error: 'This item already has a location assigned' };
    }

    // Create the location assignment
    const location = await prisma.inwardLocation.create({
      data: {
        floor,
        chamber,
        row,
        column,
        inwardItemId: inwardItem.id,
      },
    });

    revalidatePath('/dashboard/inventory/assign-location');
    revalidatePath('/dashboard/inventory');

    return {
      success: true,
      location,
      invoiceNumber: inwardItem.inwardEntry.invoiceNumber,
      locationId: location.id,
      totalBoxes: inwardItem.quantity || 0,
    };
  } catch (error: any) {
    console.error('Error assigning location:', error);
    return { error: error.message || 'Failed to assign location' };
  }
}

export async function getAvailableLocations(warehouseId?: string) {
  try {
    // Get active warehouse
    const activeWarehouse = warehouseId
      ? await prisma.warehouse.findUnique({
          where: { id: warehouseId },
          select: {
            chambers: true,
          },
        })
      : await prisma.warehouse.findFirst({
          where: { isActive: true },
          select: {
            chambers: true,
          },
        });

    if (!activeWarehouse) {
      return { error: 'No active warehouse found', locations: [] };
    }

    // Get occupied locations
    const occupiedLocations = await prisma.inwardLocation.findMany({
      select: {
        floor: true,
        chamber: true,
        row: true,
        column: true,
      },
    });

    return {
      success: true,
      chambers: activeWarehouse.chambers || [],
      occupiedLocations,
    };
  } catch (error: any) {
    console.error('Error fetching available locations:', error);
    return { error: error.message || 'Failed to fetch locations', locations: [] };
  }
}

export async function updateLocation(locationId: string, data: {
  floor: string;
  chamber: string;
  row: string;
  column: string;
}) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { error: 'Unauthorized' };
    }

    const { floor, chamber, row, column } = data;

    // Check if new location already exists (excluding current)
    const existingLocation = await prisma.inwardLocation.findFirst({
      where: {
        AND: [
          { floor, chamber, row, column },
          { id: { not: locationId } },
        ],
      },
    });

    if (existingLocation) {
      return { error: 'This location is already occupied' };
    }

    const location = await prisma.inwardLocation.update({
      where: { id: locationId },
      data: { floor, chamber, row, column },
    });

    revalidatePath('/dashboard/inventory/assign-location');
    revalidatePath('/dashboard/inventory');

    return { success: true, location };
  } catch (error: any) {
    console.error('Error updating location:', error);
    return { error: error.message || 'Failed to update location' };
  }
}

export async function deleteLocation(locationId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      return { error: 'Unauthorized' };
    }

    await prisma.inwardLocation.delete({
      where: { id: locationId },
    });

    revalidatePath('/dashboard/inventory/assign-location');
    revalidatePath('/dashboard/inventory');

    return { success: true, message: 'Location deleted successfully' };
  } catch (error: any) {
    console.error('Error deleting location:', error);
    return { error: error.message || 'Failed to delete location' };
  }
}

export async function getInwardItemsByInvoice(invoiceNumber: string) {
  try {
    const items = await prisma.inwardItem.findMany({
      where: {
        inwardEntry: {
          invoiceNumber: {
            contains: invoiceNumber,
            mode: 'insensitive',
          },
        },
      },
      include: {
        inwardEntry: {
          select: {
            invoiceNumber: true,
            customerName: true,
            inwardDate: true,
          },
        },
        inwardLocation: {
          select: {
            floor: true,
            chamber: true,
            row: true,
            column: true,
          },
        },
      },
      orderBy: {
        inwardEntry: {
          inwardDate: 'desc',
        },
      },
    });

    return { success: true, items };
  } catch (error: any) {
    console.error('Error fetching inward items:', error);
    return { error: error.message || 'Failed to fetch items', items: [] };
  }
}

export async function getLocationsByItemIds(itemIds: string[]) {
  try {
    if (itemIds.length === 0) {
      return { success: true, locations: [] };
    }

    const locations = await prisma.inwardLocation.findMany({
      where: {
        inwardItemId: { in: itemIds },
      },
      include: {
        inwardItem: {
          include: {
            inwardEntry: {
              select: {
                invoiceNumber: true,
                customerName: true,
              },
            },
          },
        },
      },
    });

    return { success: true, locations };
  } catch (error: any) {
    console.error('Error fetching locations by item IDs:', error);
    return { error: error.message || 'Failed to fetch locations', locations: [] };
  }
}
