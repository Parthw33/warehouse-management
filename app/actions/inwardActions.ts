'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Validation helper functions
function validateRequiredFields(
  customerName: string,
  mobile: string,
  inwardDate: string,
  items: any[]
): string | null {
  if (!customerName?.trim()) return 'Customer name is required';
  if (!mobile?.trim()) return 'Mobile number is required';
  if (!inwardDate) return 'Inward date is required';
  if (!items?.length) return 'At least one item is required';
  return null;
}

function validateMobile(mobile: string): boolean {
  const mobileRegex = /^[6-9]\d{9}$/;
  return mobileRegex.test(mobile);
}

function validateItems(items: any[]): string | null {
  for (const item of items) {
    if (!item.type?.trim() || !item.marking?.trim()) {
      return 'Each item must have type and marking';
    }
    const quantity = Number(item.quantity);
    const weight = Number(item.weight);

    if (Number.isNaN(quantity) || Number.isNaN(weight)) {
      return 'Invalid quantity or weight values';
    }
    if (quantity <= 0 || weight <= 0) {
      return 'Quantity and weight must be positive numbers';
    }
  }
  return null;
}

// Optimized invoice number generation
async function generateInvoiceNumber(): Promise<string> {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const dateKey = `${dd}${mm}${yy}`;

  // Use aggregation to get max invoice number for today - more efficient than findFirst
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  // Get the latest invoice using a more efficient query with index
  const latestInvoice = await prisma.inwardEntry.findFirst({
    where: {
      invoiceNumber: {
        startsWith: `INV-${dateKey}-`,
      },
      createdAt: {
        gte: todayStart,
        lt: todayEnd,
      },
    },
    select: {
      invoiceNumber: true,
    },
    orderBy: {
      invoiceNumber: 'desc', // Sort by invoice number instead of createdAt
    },
  });

  let serialNumber = 1;
  if (latestInvoice) {
    const lastSerial = latestInvoice.invoiceNumber.split('-')[2];
    serialNumber = Number.parseInt(lastSerial, 10) + 1;
  }

  const serialStr = String(serialNumber).padStart(6, '0');
  return `INV-${dateKey}-${serialStr}`;
}

export async function submitInwardOrder(data: {
  customerName: string;
  mobile: string;
  inwardDate: string;
  items: any[];
}) {
  try {
    const { customerName, mobile, inwardDate, items } = data;

    // Fast validation - fail fast approach
    const fieldError = validateRequiredFields(customerName, mobile, inwardDate, items);
    if (fieldError) {
      return { success: false, error: fieldError };
    }

    if (!validateMobile(mobile)) {
      return {
        success: false,
        error: 'Invalid mobile number. Must be a 10-digit number starting with 6-9',
      };
    }

    const itemError = validateItems(items);
    if (itemError) {
      return { success: false, error: itemError };
    }

    // Generate invoice number
    const generatedInvoiceNumber = await generateInvoiceNumber();

    // Pre-process items data outside of database transaction
    const processedItems = items.map((item) => {
      const quantity = Number(item.quantity);
      const weightPerUnit = Number(item.weight);
      return {
        type: item.type.trim(),
        marking: item.marking.trim(),
        quantity,
        weightPerUnit,
        totalWeight: quantity * weightPerUnit,
        note: item.note?.trim() || null,
      };
    });

    // Use transaction for atomicity and consistency
    const inwardEntry = await prisma.$transaction(async (tx) => {
      // Create inward entry with all items in one operation
      return await tx.inwardEntry.create({
        data: {
          invoiceNumber: generatedInvoiceNumber,
          customerName: customerName.trim(),
          mobile: mobile.trim(),
          inwardDate: new Date(inwardDate),
          items: {
            create: processedItems,
          },
        },
        select: {
          id: true,
          invoiceNumber: true,
          customerName: true,
          mobile: true,
          inwardDate: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              type: true,
              marking: true,
              quantity: true,
              weightPerUnit: true,
              totalWeight: true,
              note: true,
            },
          },
        },
      });
    });

    // Revalidate cache for relevant pages
    revalidatePath('/inward');
    revalidatePath('/dashboard');

    return {
      success: true,
      data: inwardEntry,
      message: `Invoice ${generatedInvoiceNumber} created successfully`,
    };
  } catch (error: any) {
    console.error('Inward order submission error:', error);

    // Handle specific Prisma errors
    if (error.code === 'P2002') {
      return {
        success: false,
        error: 'Duplicate invoice number. Please try again.',
      };
    }

    return {
      success: false,
      error: error.message || 'Failed to create inward order. Please try again.',
    };
  }
}

// Additional helper function to get latest invoice info (for frontend display)
export async function getLatestInvoiceNumber() {
  try {
    const latest = await prisma.inwardEntry.findFirst({
      select: {
        invoiceNumber: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 1,
    });

    return { success: true, invoiceNumber: latest?.invoiceNumber || null };
  } catch (error: any) {
    console.error('Get latest invoice error:', error);
    return { success: false, error: error.message };
  }
}

// Get recent inward entries with pagination
export async function getRecentInwardEntries(options?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  try {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const search = options?.search?.trim() || '';

    const skip = (page - 1) * limit;

    // Build where clause for search
    const whereClause = search
      ? {
          OR: [
            { invoiceNumber: { contains: search, mode: 'insensitive' as const } },
            { customerName: { contains: search, mode: 'insensitive' as const } },
            { mobile: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    // Get total count for pagination
    const totalCount = await prisma.inwardEntry.count({
      where: whereClause,
    });

    // Get entries with items
    const entries = await prisma.inwardEntry.findMany({
      where: whereClause,
      include: {
        items: {
          select: {
            id: true,
            type: true,
            marking: true,
            quantity: true,
            weightPerUnit: true,
            totalWeight: true,
            note: true,
          },
        },
        warehouse: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(totalCount / limit);

    return {
      success: true,
      data: {
        entries,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
    };
  } catch (error: any) {
    console.error('Get recent inward entries error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch inward entries',
    };
  }
}

// Get single inward entry by invoice number
export async function getInwardEntryByInvoice(invoiceNumber: string) {
  try {
    if (!invoiceNumber?.trim()) {
      return { success: false, error: 'Invoice number is required' };
    }

    const entry = await prisma.inwardEntry.findUnique({
      where: { invoiceNumber: invoiceNumber.trim() },
      include: {
        items: {
          select: {
            id: true,
            type: true,
            marking: true,
            quantity: true,
            weightPerUnit: true,
            totalWeight: true,
            note: true,
            createdAt: true,
            inwardLocation: {
              select: {
                floor: true,
                chamber: true,
                row: true,
                column: true,
              },
            },
          },
        },
        warehouse: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });

    if (!entry) {
      return { success: false, error: 'Inward entry not found' };
    }

    return { success: true, data: entry };
  } catch (error: any) {
    console.error('Get inward entry error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch inward entry',
    };
  }
}

// Get inward entries statistics
export async function getInwardStats() {
  try {
    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get this week's date range
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());

    // Get this month's date range
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [todayCount, weekCount, monthCount, totalCount] = await Promise.all([
      prisma.inwardEntry.count({
        where: { createdAt: { gte: today, lt: tomorrow } },
      }),
      prisma.inwardEntry.count({
        where: { createdAt: { gte: weekStart } },
      }),
      prisma.inwardEntry.count({
        where: { createdAt: { gte: monthStart } },
      }),
      prisma.inwardEntry.count(),
    ]);

    // Get total items count
    const totalItems = await prisma.inwardItem.count();

    // Get latest entry
    const latestEntry = await prisma.inwardEntry.findFirst({
      select: {
        invoiceNumber: true,
        customerName: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: {
        todayCount,
        weekCount,
        monthCount,
        totalCount,
        totalItems,
        latestEntry,
      },
    };
  } catch (error: any) {
    console.error('Get inward stats error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch statistics',
    };
  }
}
