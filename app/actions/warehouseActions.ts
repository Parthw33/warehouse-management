'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createWarehouse(formData: FormData) {
  try {
    // Check if a warehouse already exists
    const existing = await prisma.warehouse.findFirst();
    if (existing) {
      return { error: 'A warehouse already exists. Only one warehouse is allowed.' };
    }

    const name = formData.get('name') as string;
    const location = formData.get('location') as string;
    const capacity = formData.get('capacity') as string;
    const description = formData.get('description') as string;
    const managerId = formData.get('managerId') as string;
    const isActive = formData.get('isActive') === 'true';
    const gstin = formData.get('gstin') as string;
    const registrationNumber = formData.get('registrationNumber') as string;
    const contactNumber = formData.get('contactNumber') as string;
    const chambersRaw = formData.get('chambers') as string;

    let chambers = [];
    try {
      chambers = chambersRaw ? JSON.parse(chambersRaw) : [];
    } catch (e) {
      console.error('Error parsing chambers:', e);
      chambers = [];
    }

    if (!name) {
      return { error: 'Warehouse name is required' };
    }

    const parsedCapacity = capacity ? Number(capacity) : null;

    const warehouse = await prisma.warehouse.create({
      data: {
        name,
        location: location || null,
        ...(typeof parsedCapacity === 'number' && !Number.isNaN(parsedCapacity)
          ? { capacity: parsedCapacity }
          : {}),
        description: description || null,
        managerId: !managerId || managerId === 'None' || managerId === '' ? null : managerId,
        isActive,
        gstin: gstin || null,
        registrationNumber: registrationNumber || null,
        contactNumber: contactNumber || null,
        chambers: chambers.length > 0 ? chambers : null,
      },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    revalidatePath('/dashboard/warehouses');
    return { success: true, warehouse };
  } catch (error: any) {
    console.error('Warehouse creation error:', error);
    return { error: error.message || 'Failed to create warehouse' };
  }
}

export async function deleteWarehouse(id: string, userRole?: string) {
  try {
    // Only superAdmin can delete
    if (!isSuperAdmin(userRole)) {
      return { error: 'Only superAdmin can delete the warehouse.' };
    }
    await prisma.warehouse.delete({
      where: { id },
    });

    revalidatePath('/dashboard/warehouses');
    revalidatePath('/dashboard');
    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Warehouse deletion error:', error);
    return { error: error.message || 'Failed to delete warehouse' };
  }
}

// Unified getWarehouse function: returns the warehouse if exists, or error if not
export async function getWarehouse() {
  try {
    const warehouse = await prisma.warehouse.findFirst({
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!warehouse) {
      return { error: 'No warehouse found' };
    }

    return { success: true, warehouse };
  } catch (error: any) {
    return { error: error.message || 'Failed to fetch warehouse' };
  }
}

// Get warehouse by ID
export async function getWarehouseById(id: string) {
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        location: true,
        chambers: true,
        createdAt: true,
        updatedAt: true,
        capacity: true,
        contactNumber: true,
        managerId: true,
        gstin: true,
        registrationNumber: true,
        description: true,
        isActive: true,
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!warehouse) {
      return { error: 'No warehouse found' };
    }

    return { success: true, warehouse };
  } catch (error: any) {
    return { error: error.message || 'Failed to fetch warehouse' };
  }
}

// Get all warehouses
export async function getWarehouses() {
  try {
    const warehouse = await prisma.warehouse.findMany({
      where: { isActive: true },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return { success: true, warehouse };
  } catch (error: any) {
    return { error: error.message || 'Failed to fetch warehouses' };
  }
}

// Helper function to check if user is superAdmin (case insensitive)
const isSuperAdmin = (role: string | null | undefined) => {
  if (!role) return false;
  return role === 'superAdmin' || role.toLowerCase() === 'superadmin';
};

// Add explicit export to prevent hash mismatches
export async function getActiveWarehouse() {
  try {
    const warehouse = await prisma.warehouse.findFirst({
      where: { isActive: true },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return { success: true, warehouse };
  } catch (error: any) {
    console.error('Active warehouse fetch error:', error);
    return { error: error.message || 'Failed to fetch active warehouse' };
  }
}

export async function updateWarehouse(id: string, formData: FormData) {
  try {
    console.log('[updateWarehouse] Called with id:', id);
    const name = formData.get('name') as string;
    const location = formData.get('location') as string;
    const capacity = Number(formData.get('capacity'));
    const description = formData.get('description') as string;
    let managerId = formData.get('managerId') as string | null;

    // Handle invalid managerId values
    if (
      !managerId ||
      managerId === '' ||
      managerId === 'None' ||
      managerId === 'no-manager' ||
      managerId === 'null' ||
      managerId === 'undefined'
    ) {
      managerId = null;
    }

    // Accept both 'on' and 'true' as active
    const isActiveRaw = formData.get('isActive');
    const isActive = isActiveRaw === 'on' || isActiveRaw === 'true';
    const gstin = formData.get('gstin') as string;
    const registrationNumber = formData.get('registrationNumber') as string;
    const contactNumber = formData.get('contactNumber') as string;
    const chambersRaw = formData.get('chambers') as string;

    let chambers = [];
    try {
      chambers = chambersRaw ? JSON.parse(chambersRaw) : [];
    } catch (e) {
      console.error('Error parsing chambers:', e);
      chambers = [];
    }

    if (!name) {
      return { error: 'Warehouse name is required' };
    }

    // Use transaction to ensure atomicity
    console.log('[updateWarehouse] formData:', Object.fromEntries(formData.entries()));
    const warehouse = await prisma.$transaction(async (tx) => {
      // If this warehouse is being set as active, deactivate all others
      if (isActive) {
        await tx.warehouse.updateMany({
          where: { isActive: true },
          data: { isActive: false },
        });
      }

      // Update the warehouse
      return await tx.warehouse.update({
        where: { id },
        data: {
          name,
          location: location || null,
          ...(typeof capacity === 'number' && !Number.isNaN(capacity) ? { capacity } : {}),
          description: description || null,
          managerId,
          isActive,
          gstin: gstin || null,
          registrationNumber: registrationNumber || null,
          contactNumber: contactNumber || null,
          chambers: chambers.length > 0 ? chambers : null,
        },
        include: {
          manager: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });

    revalidatePath('/dashboard/warehouses');
    revalidatePath('/dashboard');
    revalidatePath('/');
    console.log('[updateWarehouse] Returning warehouse:', warehouse);
    return { success: true, warehouse };
  } catch (error: any) {
    console.error('Warehouse update error:', error);
    return { error: error.message || 'Failed to update warehouse' };
  }
}

export async function getInventoryRecords() {
  try {
    const records = await prisma.inwardInventoryRecord.findMany({
      select: {
        id: true,
        marking: true,
        originalQuantity: true,
        weightLiterPerBox: true,
        remark: true,
      },
    });
    return { success: true, records };
  } catch (error: any) {
    console.error('Failed to fetch inventory records:', error);
    return { error: error.message || 'Failed to fetch records' };
  }
}

export async function getInboundItems(invoiceNumber: string) {
  try {
    const records = await prisma.inwardInventoryRecord.findMany({
      where: {
        inward: {
          invoiceNumber: invoiceNumber,
        },
      },
      select: {
        id: true,
        marking: true,
        originalQuantity: true,
        weightLiterPerBox: true,
        remark: true,
        location: true,
      },
    });
    return { success: true, items: records };
  } catch (error: any) {
    console.error('Failed to fetch inbound items:', error);
    return { error: error.message || 'Failed to fetch items' };
  }
}

export async function updateInboundItems(invoiceNumber: string, items: any[]) {
  try {
    for (const updatedItem of items) {
      const { location, ...itemData } = updatedItem;

      if (location?.floor && location?.chamber && location?.row && location?.column) {
        // Check if location is already occupied by another item
        const existing = await prisma.inwardLocation.findFirst({
          where: {
            floor: location.floor,
            chamber: location.chamber,
            row: location.row,
            column: location.column,
            NOT: { inwardInventoryRecordId: itemData.id }, // Exclude current item
          },
        });

        if (existing) {
          return {
            error: `Location ${location.floor}/${location.chamber}/${location.row}${location.column} is already occupied. Please choose a different location.`,
            status: 409,
          };
        }

        await prisma.inwardLocation.upsert({
          where: { inwardInventoryRecordId: itemData.id },
          update: {
            floor: location.floor,
            chamber: location.chamber,
            row: location.row,
            column: location.column,
          },
          create: {
            floor: location.floor,
            chamber: location.chamber,
            row: location.row,
            column: location.column,
            inwardItem: {
              connect: { id: itemData.id },
            },
            inwardInventoryRecord: {
              connect: { id: itemData.id },
            },
          },
        });
      } else {
        // Remove location if no location data
        await prisma.inwardLocation.deleteMany({
          where: { inwardInventoryRecordId: itemData.id },
        });
      }

      // Update the item data
      await prisma.inwardInventoryRecord.update({
        where: { id: itemData.id },
        data: {
          marking: itemData.marking,
          originalQuantity: itemData.quantity,
          weightLiterPerBox: itemData.weightPerQty,
          remark: itemData.note,
        },
      });
    }

    return { success: true, message: 'Items updated successfully' };
  } catch (error: any) {
    console.error('Failed to update inbound items:', error);
    return { error: error.message || 'Failed to update items' };
  }
}

// Get all floors for a warehouse
export async function getWarehouseFloors(warehouseId: string) {
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseId },
      select: { chambers: true },
    });

    if (!warehouse?.chambers) {
      return { success: true, floors: [] };
    }

    const chambers = warehouse.chambers as any[];
    const floors = Array.from(new Set(chambers.map((chamber) => chamber.floor))).sort((a, b) =>
      a.localeCompare(b)
    );

    return { success: true, floors };
  } catch (error: any) {
    console.error('Failed to get warehouse floors:', error);
    return { error: error.message || 'Failed to get floors' };
  }
}

// Get chambers for a specific floor
export async function getFloorChambers(warehouseId: string, floor: string) {
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseId },
      include: {
        inwardEntries: {
          include: {
            items: {
              include: {
                inwardLocation: true,
              },
            },
          },
        },
      },
    });

    if (!warehouse?.chambers) {
      return { success: true, chambers: [] };
    }

    const chambers = warehouse.chambers as any[];
    const floorChambers = chambers.filter((chamber) => chamber.floor === floor);

    const chamberDetails = floorChambers.map((chamber: any) => {
      const xFrom = Number(chamber.xDimension.from);
      const xTo = Number(chamber.xDimension.to);
      const yFrom = Number(chamber.yDimension.from);
      const yTo = Number(chamber.yDimension.to);

      const calculatedCapacity = (xTo - xFrom + 1) * (yTo - yFrom + 1);

      // Calculate filled locations
      const filledLocations =
        warehouse.inwardEntries?.reduce((total: number, entry: any) => {
          return (
            total +
            (entry.items?.filter(
              (item: any) =>
                item.inwardLocation?.floor === floor &&
                item.inwardLocation?.chamber === chamber.name
            ).length || 0)
          );
        }, 0) || 0;

      const availableLocations = calculatedCapacity - filledLocations;
      const filledPercentage =
        calculatedCapacity > 0 ? (filledLocations / calculatedCapacity) * 100 : 0;

      return {
        name: chamber.name,
        xDimension: chamber.xDimension,
        yDimension: chamber.yDimension,
        calculatedCapacity,
        filledLocations,
        availableLocations,
        filledPercentage,
      };
    });

    return { success: true, chambers: chamberDetails };
  } catch (error: any) {
    console.error('Failed to get floor chambers:', error);
    return { error: error.message || 'Failed to get chambers' };
  }
}

export async function getChamberLocations(warehouseId: string, floor: string, chamber: string) {
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseId },
      include: {
        inwardEntries: {
          include: {
            items: {
              include: {
                inwardLocation: true,
              },
            },
          },
        },
      },
    });

    if (!warehouse?.chambers) {
      return { success: true, locations: [] };
    }

    const chambers = warehouse.chambers as any[];
    const targetChamber = chambers.find((c: any) => c.floor === floor && c.name === chamber);

    if (!targetChamber) {
      return { error: 'Chamber not found' };
    }

    const xFrom = Number(targetChamber.xDimension.from);
    const xTo = Number(targetChamber.xDimension.to);
    const yFrom = Number(targetChamber.yDimension.from);
    const yTo = Number(targetChamber.yDimension.to);

    const calculatedCapacity = (xTo - xFrom + 1) * (yTo - yFrom + 1);

    // Get occupied locations for this chamber
    const occupiedLocations = await prisma.inwardLocation.findMany({
      where: {
        floor,
        chamber,
      },
      select: {
        row: true,
        column: true,
      },
    });

    const occupiedSet = new Set(occupiedLocations.map((loc) => `${loc.row}${loc.column}`));

    // Generate all possible locations
    const locations = [];
    for (let x = xFrom; x <= xTo; x++) {
      for (let y = yFrom; y <= yTo; y++) {
        const row = String.fromCodePoint(65 + (x - xFrom));
        const column = String(y - yFrom + 1);
        const locationKey = `${row}${column}`;

        locations.push({
          row,
          column,
          isOccupied: occupiedSet.has(locationKey),
        });
      }
    }

    return {
      success: true,
      locations,
      calculatedCapacity,
      occupiedCount: occupiedLocations.length,
      availableCount: calculatedCapacity - occupiedLocations.length,
    };
  } catch (error: any) {
    console.error('Failed to get chamber locations:', error);
    return { error: error.message || 'Failed to get locations' };
  }
}

export async function assignEnhancedLocation(invoiceNumber: string, locationData: any) {
  try {
    const { warehouseId, floor, chamber, row, column } = locationData;

    // Validate required fields
    if (!warehouseId || !floor || !chamber || !row || !column) {
      return { error: 'All location fields are required' };
    }

    // Check if the location is already occupied
    const existingLocation = await prisma.inwardLocation.findFirst({
      where: {
        floor,
        chamber,
        row,
        column,
      },
    });

    if (existingLocation) {
      return {
        error: `Location ${floor}/${chamber}/${row}${column} is already occupied. Please choose a different location.`,
        status: 409,
      };
    }

    // Find the inward entry by invoice number
    const inwardEntry = await prisma.inwardEntry.findUnique({
      where: { invoiceNumber },
      include: {
        items: {
          include: {
            inwardLocation: true,
          },
        },
      },
    });

    if (!inwardEntry) {
      return { error: 'Inward entry not found for this invoice number' };
    }

    // Update the inward entry with warehouse information
    await prisma.inwardEntry.update({
      where: { invoiceNumber },
      data: {
        warehouseId,
      },
    });

    // For each item in the inward entry, create or update location
    const locationUpdates = inwardEntry.items.map(async (item) => {
      // Check if item already has a location
      const existingItemLocation = await prisma.inwardLocation.findUnique({
        where: { inwardItemId: item.id },
      });

      if (existingItemLocation) {
        // Update existing location
        return prisma.inwardLocation.update({
          where: { id: existingItemLocation.id },
          data: {
            floor,
            chamber,
            row,
            column,
          },
        });
      } else {
        // Create new location
        return prisma.inwardLocation.create({
          data: {
            floor,
            chamber,
            row,
            column,
            inwardItemId: item.id,
            inwardInventoryRecordId: item.id, // Assuming 1:1 relationship for now
          },
        });
      }
    });

    await Promise.all(locationUpdates);

    return {
      success: true,
      message: `Location ${floor}/${chamber}/${row}${column} assigned successfully to invoice ${invoiceNumber}`,
      data: locationData,
    };
  } catch (error: any) {
    console.error('Enhanced location assignment error:', error);
    return { error: error.message || 'Failed to assign location' };
  }
}

// Assign location (for old system - InwardInventoryRecord)
export async function assignLocation(items: any[]) {
  try {
    const updates = items.map(async (item) => {
      if (
        item.location?.floor &&
        item.location?.chamber &&
        item.location?.row &&
        item.location?.column
      ) {
        // Check if location is already occupied by another item
        const existing = await prisma.inwardLocation.findFirst({
          where: {
            floor: item.location.floor,
            chamber: item.location.chamber,
            row: item.location.row,
            column: item.location.column,
            NOT: { inwardInventoryRecordId: item.id },
          },
        });

        if (existing) {
          throw new Error(
            `Location ${item.location.floor}/${item.location.chamber}/${item.location.row}${item.location.column} is already occupied.`
          );
        }

        // Create or update InwardLocation
        await prisma.inwardLocation.upsert({
          where: { inwardInventoryRecordId: item.id },
          update: {
            floor: item.location.floor,
            chamber: item.location.chamber,
            row: item.location.row,
            column: item.location.column,
          },
          create: {
            floor: item.location.floor,
            chamber: item.location.chamber,
            row: item.location.row,
            column: item.location.column,
            inwardItem: {
              connect: { id: item.id },
            },
            inwardInventoryRecord: {
              connect: { id: item.id },
            },
          },
        });
      } else {
        // Remove location if no location data
        await prisma.inwardLocation.deleteMany({
          where: { inwardInventoryRecordId: item.id },
        });
      }
    });

    await Promise.all(updates);

    return { success: true, message: 'Locations updated successfully' };
  } catch (error: any) {
    console.error('Failed to update locations:', error);
    return { error: error.message || 'Failed to update locations' };
  }
}

// Get warehouse capacity
export async function getWarehouseCapacity(warehouseId?: string) {
  try {
    const whereClause = warehouseId ? { id: warehouseId } : {};

    const warehouses = await prisma.warehouse.findMany({
      where: whereClause,
      include: {
        inwardEntries: {
          include: {
            items: {
              include: {
                inwardLocation: true,
              },
            },
          },
        },
      },
    });

    let totalCapacity = 0;
    let filledCapacity = 0;
    const breakdown: Array<{
      warehouseId: string;
      warehouseName: string;
      floor: string;
      chamber: string;
      row: string;
      column: string;
      filled: number;
      total: number;
    }> = [];

    // Calculate capacity based on actual data
    warehouses.forEach((warehouse) => {
      // Define capacity structure for each warehouse
      const floors = ['G', '1st', '2nd', '3rd'];
      const chambers = ['A', 'B', 'C', 'D'];
      const rows = ['1', '2', '3', '4', '5'];
      const columns = ['1', '2', '3', '4', '5'];

      floors.forEach((floor) => {
        chambers.forEach((chamber) => {
          rows.forEach((row) => {
            columns.forEach((column) => {
              // Check if this location is occupied
              const isOccupied = warehouse.inwardEntries.some((entry) =>
                entry.items.some(
                  (item) =>
                    item.inwardLocation?.floor === floor &&
                    item.inwardLocation?.chamber === chamber &&
                    item.inwardLocation?.row === row &&
                    item.inwardLocation?.column === column
                )
              );

              const locationCapacity = 10; // Capacity per location
              totalCapacity += locationCapacity;

              if (isOccupied) {
                filledCapacity += locationCapacity;
              }

              breakdown.push({
                warehouseId: warehouse.id,
                warehouseName: warehouse.name,
                floor,
                chamber,
                row,
                column,
                filled: isOccupied ? locationCapacity : 0,
                total: locationCapacity,
              });
            });
          });
        });
      });
    });

    const availableCapacity = totalCapacity - filledCapacity;
    const percentFilled =
      totalCapacity > 0 ? Math.round((filledCapacity / totalCapacity) * 100) : 0;

    // Alert logic
    let alert: 'none' | 'warning' | 'full' = 'none';
    if (percentFilled >= 100) alert = 'full';
    else if (percentFilled >= 90) alert = 'warning';

    return {
      success: true,
      data: {
        totalCapacity,
        filledCapacity,
        availableCapacity,
        percentFilled,
        alert,
        breakdown,
      },
    };
  } catch (error) {
    console.error('Warehouse capacity fetch error:', error);
    return { error: 'Failed to fetch warehouse capacity' };
  }
}
