'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

// Helper to generate unique outward receipt number
async function generateOutwardReceiptNumber(): Promise<string> {
  const today = new Date();
  const year = today.getFullYear().toString().slice(-2);
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');

  const prefix = `OUT-${year}${month}${day}-`;

  const lastOutward = await prisma.outwardEntry.findFirst({
    where: { receiptNumber: { startsWith: prefix } },
    orderBy: { receiptNumber: 'desc' },
    select: { receiptNumber: true },
  });

  let sequence = 1;
  if (lastOutward) {
    const lastSequence = Number.parseInt(lastOutward.receiptNumber.slice(-4), 10);
    sequence = lastSequence + 1;
  }

  return `${prefix}${sequence.toString().padStart(4, '0')}`;
}

// Get available inward items grouped by entry
export async function getAvailableInwardItems(search?: string) {
  try {
    // First, get all inward items with their outward quantities
    const inwardItems = await prisma.inwardItem.findMany({
      where: {
        ...(search && {
          OR: [
            { marking: { contains: search, mode: 'insensitive' as const } },
            { type: { contains: search, mode: 'insensitive' as const } },
            { inwardEntry: { invoiceNumber: { contains: search, mode: 'insensitive' as const } } },
            { inwardEntry: { customerName: { contains: search, mode: 'insensitive' as const } } },
          ],
        }),
      },
      include: {
        inwardEntry: {
          select: {
            id: true,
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
        outwardItems: {
          select: {
            quantity: true,
          },
        },
      },
      orderBy: {
        inwardEntry: {
          inwardDate: 'desc',
        },
      },
    });

    // Calculate available quantities and group by entry
    const entriesMap = new Map();

    for (const item of inwardItems) {
      const dispatchedQuantity = item.outwardItems.reduce((sum, oi) => sum + oi.quantity, 0);
      const availableQuantity = item.quantity - dispatchedQuantity;

      // Only include items with available quantity
      if (availableQuantity > 0) {
        const entryId = item.inwardEntry.id;
        
        if (!entriesMap.has(entryId)) {
          entriesMap.set(entryId, {
            id: item.inwardEntry.id,
            invoiceNumber: item.inwardEntry.invoiceNumber,
            customerName: item.inwardEntry.customerName,
            inwardDate: item.inwardEntry.inwardDate,
            items: [],
          });
        }

        entriesMap.get(entryId).items.push({
          id: item.id,
          marking: item.marking,
          type: item.type,
          quantity: item.quantity,
          weightPerUnit: item.weightPerUnit,
          totalWeight: item.totalWeight,
          availableQuantity,
          totalQuantity: item.quantity,
          outwardQuantity: dispatchedQuantity,
          hasLocation: !!item.inwardLocation,
          inwardEntryId: item.inwardEntry.id,
        });
      }
    }

    const entries = Array.from(entriesMap.values());

    return { success: true, entries };
  } catch (error: any) {
    console.error('Error fetching available inward items:', error);
    return { error: error.message || 'Failed to fetch available items', entries: [] };
  }
}

// Create a new outward entry
export async function createOutwardEntry(data: {
  dealerId: string;
  dealerName: string;
  outwardDate: string;
  deliveredBy?: string;
  vehicleNumber?: string;
  driverName?: string;
  driverMobile?: string;
  remarks?: string;
  items: Array<{
    inwardItemId: string;
    quantity: number;
    marking: string;
    type: string;
    weightPerBox: number;
  }>;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: 'Unauthorized' };
    }

    const { dealerId, dealerName, outwardDate, deliveredBy, vehicleNumber, driverName, driverMobile, remarks, items } = data;

    if (!dealerId || items.length === 0) {
      return { error: 'Dealer and at least one item are required' };
    }

    // Get active warehouse
    const activeWarehouse = await prisma.warehouse.findFirst({
      where: { isActive: true },
      select: { id: true },
    });

    // Validate item quantities against available stock and collect related inward entry IDs
    const relatedInwardEntryIds: string[] = [];
    
    for (const item of items) {
      const inwardItem = await prisma.inwardItem.findUnique({
        where: { id: item.inwardItemId },
        include: {
          outwardItems: {
            select: { quantity: true },
          },
        },
      });

      if (!inwardItem) {
        return { error: `Item not found: ${item.marking}` };
      }

      // Collect the inward entry ID for this item
      if (inwardItem.inwardEntryId && !relatedInwardEntryIds.includes(inwardItem.inwardEntryId)) {
        relatedInwardEntryIds.push(inwardItem.inwardEntryId);
      }

      const dispatchedQuantity = inwardItem.outwardItems.reduce((sum, oi) => sum + oi.quantity, 0);
      const availableQuantity = inwardItem.quantity - dispatchedQuantity;

      if (item.quantity > availableQuantity) {
        return {
          error: `Cannot dispatch ${item.quantity} of ${item.marking}. Only ${availableQuantity} available.`,
        };
      }
    }

    const receiptNumber = await generateOutwardReceiptNumber();
    const totalBoxes = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalWeight = items.reduce((sum, item) => sum + item.quantity * item.weightPerBox, 0);

    const outwardEntry = await prisma.$transaction(async (tx) => {
      // Create outward entry
      const newOutward = await tx.outwardEntry.create({
        data: {
          receiptNumber,
          outwardDate: new Date(outwardDate),
          partyName: dealerName,
          dealerId,
          deliveredBy: deliveredBy || null,
          vehicleNumber: vehicleNumber || null,
          driverName: driverName || null,
          driverMobile: driverMobile || null,
          remarks: remarks || null,
          totalBoxes,
          totalWeight,
          createdById: session.user.id,
          warehouseId: activeWarehouse?.id || null,
          relatedInwardEntryIds, // Store related inward entry IDs
          items: {
            create: items.map((item) => ({
              inwardItemId: item.inwardItemId,
              quantity: item.quantity,
              marking: item.marking,
              type: item.type,
              weightPerBox: item.weightPerBox,
              totalWeight: item.quantity * item.weightPerBox,
              locationUnassigned: true,
              unassignedAt: new Date(),
            })),
          },
        },
        include: {
          items: {
            include: {
              inwardItem: true,
            },
          },
        },
      });

      // Unassign locations for the dispatched inward items
      for (const item of items) {
        await tx.inwardLocation.deleteMany({
          where: { inwardItemId: item.inwardItemId },
        });
      }

      return newOutward;
    });

    revalidatePath('/outward');
    revalidatePath('/dashboard/inventory');
    return { success: true, outwardEntry };
  } catch (error: any) {
    console.error('Error creating outward entry:', error);
    return { error: error.message || 'Failed to create outward entry' };
  }
}

// Get outward entry by receipt number
export async function getOutwardEntryByReceiptNumber(receiptNumber: string) {
  try {
    const entry = await prisma.outwardEntry.findUnique({
      where: { receiptNumber },
      include: {
        dealer: {
          select: {
            name: true,
            mobile: true,
            address: true,
            gst: true,
          },
        },
        warehouse: {
          select: {
            name: true,
            location: true,
            gstin: true,
            contactNumber: true,
          },
        },
        createdBy: {
          select: {
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            inwardItem: {
              select: {
                marking: true,
                type: true,
                inwardEntry: {
                  select: {
                    invoiceNumber: true,
                  },
                },
              },
            },
          },
        },
        laborAssignments: {
          select: {
            id: true,
            laborId: true,
            assignedBoxes: true,
            calculatedWage: true,
          },
        },
      },
    });

    if (!entry) {
      return { error: 'Outward entry not found' };
    }

    return {
      success: true,
      entry,
    };
  } catch (error: any) {
    console.error('Error fetching outward entry:', error);
    return { error: error.message || 'Failed to fetch outward entry' };
  }
}

// Get all outward entries
export async function getOutwardEntries(search?: string, page = 1, limit = 10) {
  try {
    const skip = (page - 1) * limit;
    const where = search
      ? {
          OR: [
            { receiptNumber: { contains: search, mode: 'insensitive' as const } },
            { partyName: { contains: search, mode: 'insensitive' as const } },
            { dealer: { name: { contains: search, mode: 'insensitive' as const } } },
          ],
        }
      : {};

    const [outwardEntries, total] = await prisma.$transaction([
      prisma.outwardEntry.findMany({
        where,
        include: {
          dealer: {
            select: { name: true },
          },
          items: {
            select: {
              marking: true,
              type: true,
              quantity: true,
            },
          },
        },
        orderBy: { outwardDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.outwardEntry.count({ where }),
    ]);

    return {
      success: true,
      outwardEntries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    console.error('Error fetching outward entries:', error);
    return {
      error: error.message || 'Failed to fetch outward entries',
      outwardEntries: [],
      pagination: { total: 0, page: 1, limit: 10, totalPages: 0 },
    };
  }
}
