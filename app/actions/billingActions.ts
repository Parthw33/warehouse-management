'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// Check if user has billing access
async function checkBillingAccess() {
  const session = await auth();
  if (!session?.user?.email) {
    return { authorized: false, error: 'Not authenticated' };
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, name: true, role: true },
  });

  if (!user) {
    return { authorized: false, error: 'User not found' };
  }

  const allowedRoles = ['admin', 'superAdmin', 'manager'];
  if (!allowedRoles.includes(user.role)) {
    return { authorized: false, error: 'Access denied. Admin/Manager only.' };
  }

  return { authorized: true, user };
}

// Calculate storage days between two dates
function calculateStorageDays(inwardDate: Date, outwardDate: Date): number {
  const diff = Math.abs(new Date(outwardDate).getTime() - new Date(inwardDate).getTime());
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// Generate bill number
async function generateBillNumber(): Promise<string> {
  const now = new Date();
  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const datePrefix = `${year}${month}${day}`;

  const lastBill = await prisma.bill.findFirst({
    where: {
      billNumber: {
        contains: `BILL-${datePrefix}`,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  let sequence = 1;
  if (lastBill) {
    const lastSequence = parseInt(lastBill.billNumber.split('-')[2]);
    sequence = lastSequence + 1;
  }

  return `BILL-${datePrefix}-${String(sequence).padStart(4, '0')}`;
}

interface CreateBillInput {
  transactionId: string; // OutwardEntry ID
  transactionRef: string;
  customerName: string;
  customerAddress?: string;
  customerGST?: string;
  customerMobile?: string;
  inwardDate: Date;
  outwardDate: Date;
  rentAmount: number;
  laborInward: number;
  laborOutward: number;
  insurance: number;
  stationery: number;
  other: number;
  gstType: 'intrastate' | 'interstate';
  gstPercent: number;
  notes?: string;
}

export async function createBill(input: CreateBillInput) {
  try {
    const access = await checkBillingAccess();
    if (!access.authorized || !access.user) {
      return { success: false, error: access.error };
    }

    // Get warehouse details
    const warehouse = await prisma.warehouse.findFirst({
      where: { isActive: true },
    });

    if (!warehouse) {
      return { success: false, error: 'No active warehouse found' };
    }

    // Calculate storage days
    const storageDays = calculateStorageDays(input.inwardDate, input.outwardDate);

    // Calculate taxable amount
    const taxableAmount =
      input.rentAmount +
      input.laborInward +
      input.laborOutward +
      input.insurance +
      input.stationery +
      input.other;

    // Calculate GST
    let cgstPercent = 0;
    let cgstAmount = 0;
    let sgstPercent = 0;
    let sgstAmount = 0;
    let igstPercent = 0;
    let igstAmount = 0;

    if (input.gstType === 'intrastate') {
      // CGST + SGST (split the GST percentage)
      cgstPercent = input.gstPercent / 2;
      sgstPercent = input.gstPercent / 2;
      cgstAmount = (taxableAmount * cgstPercent) / 100;
      sgstAmount = (taxableAmount * sgstPercent) / 100;
    } else {
      // IGST (full GST percentage)
      igstPercent = input.gstPercent;
      igstAmount = (taxableAmount * igstPercent) / 100;
    }

    const totalAmount = taxableAmount + cgstAmount + sgstAmount + igstAmount;

    // Generate bill number
    const billNumber = await generateBillNumber();

    // Create bill
    const bill = await prisma.bill.create({
      data: {
        billNumber,
        billDate: new Date(),
        transactionType: 'outward',
        transactionId: input.transactionId,
        transactionRef: input.transactionRef,
        customerName: input.customerName,
        customerAddress: input.customerAddress,
        customerGST: input.customerGST,
        customerMobile: input.customerMobile,
        warehouseName: warehouse.name,
        warehouseAddress: warehouse.location,
        warehouseGST: warehouse.gstin,
        warehouseRegNo: warehouse.registrationNumber,
        inwardDate: new Date(input.inwardDate),
        outwardDate: new Date(input.outwardDate),
        storageDays,
        rentAmount: input.rentAmount,
        laborInward: input.laborInward,
        laborOutward: input.laborOutward,
        insurance: input.insurance,
        stationery: input.stationery,
        other: input.other,
        notes: input.notes,
        taxableAmount,
        cgstPercent,
        cgstAmount,
        sgstPercent,
        sgstAmount,
        igstPercent,
        igstAmount,
        gstType: input.gstType,
        totalAmount,
        paymentStatus: 'pending',
        paidAmount: 0,
        balanceAmount: totalAmount,
        createdBy: access.user.id,
        createdByName: access.user.name || 'Unknown',
      },
    });

    return { success: true, bill };
  } catch (error) {
    console.error('Error creating bill:', error);
    return { success: false, error: 'Failed to create bill' };
  }
}

export async function getBills(
  page = 1,
  limit = 10,
  search = '',
  status = '',
  fromDate = '',
  toDate = ''
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const skip = (page - 1) * limit;

    const where: any = {};
    const conditions = [];

    if (search) {
      conditions.push({
        OR: [
          { customerName: { contains: search, mode: 'insensitive' as const } },
          { billNumber: { contains: search, mode: 'insensitive' as const } },
          { transactionRef: { contains: search, mode: 'insensitive' as const } },
        ],
      });
    }

    if (status) {
      conditions.push({ paymentStatus: status });
    }

    if (fromDate && toDate) {
      conditions.push({
        billDate: {
          gte: new Date(fromDate),
          lte: new Date(toDate),
        },
      });
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    const [bills, total] = await Promise.all([
      prisma.bill.findMany({
        where,
        orderBy: { billDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.bill.count({ where }),
    ]);

    return {
      success: true,
      bills,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching bills:', error);
    return { success: false, error: 'Failed to fetch bills' };
  }
}

export async function getBillById(id: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const bill = await prisma.bill.findUnique({
      where: { id },
    });

    if (!bill) {
      return { success: false, error: 'Bill not found' };
    }

    return { success: true, bill };
  } catch (error) {
    console.error('Error fetching bill:', error);
    return { success: false, error: 'Failed to fetch bill' };
  }
}

export async function getBillByBillNumber(billNumber: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const bill = await prisma.bill.findUnique({
      where: { billNumber },
    });

    if (!bill) {
      return { success: false, error: 'Bill not found' };
    }

    return { success: true, bill };
  } catch (error) {
    console.error('Error fetching bill:', error);
    return { success: false, error: 'Failed to fetch bill' };
  }
}

export async function updateBillPayment(billId: string, paidAmount: number) {
  try {
    const access = await checkBillingAccess();
    if (!access.authorized || !access.user) {
      return { success: false, error: access.error };
    }

    const bill = await prisma.bill.findUnique({
      where: { id: billId },
    });

    if (!bill) {
      return { success: false, error: 'Bill not found' };
    }

    const newPaidAmount = bill.paidAmount + paidAmount;
    const balanceAmount = bill.totalAmount - newPaidAmount;

    let paymentStatus = 'pending';
    if (balanceAmount <= 0) {
      paymentStatus = 'paid';
    } else if (newPaidAmount > 0) {
      paymentStatus = 'partial';
    }

    const updatedBill = await prisma.bill.update({
      where: { id: billId },
      data: {
        paidAmount: newPaidAmount,
        balanceAmount: Math.max(0, balanceAmount),
        paymentStatus,
        updatedBy: access.user.id,
        updatedByName: access.user.name || 'Unknown',
      },
    });

    return { success: true, bill: updatedBill };
  } catch (error) {
    console.error('Error updating bill payment:', error);
    return { success: false, error: 'Failed to update bill payment' };
  }
}

export async function getBillsByTransaction(transactionId: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const bills = await prisma.bill.findMany({
      where: { transactionId },
      orderBy: { billDate: 'desc' },
    });

    return { success: true, bills };
  } catch (error) {
    console.error('Error fetching transaction bills:', error);
    return { success: false, error: 'Failed to fetch transaction bills' };
  }
}

export async function getInwardEntryWithLabor(outwardEntryId: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    // Get the outward entry with related inward entry IDs
    const outwardEntry = await prisma.outwardEntry.findUnique({
      where: { id: outwardEntryId },
      select: {
        relatedInwardEntryIds: true,
      },
    });

    if (!outwardEntry) {
      return { success: false, error: 'Outward entry not found' };
    }

    // If no related inward entries, try to find them from outward items (fallback for old data)
    let inwardEntryIds = outwardEntry.relatedInwardEntryIds || [];
    
    if (inwardEntryIds.length === 0) {
      const outwardItems = await prisma.outwardEntry.findUnique({
        where: { id: outwardEntryId },
        include: {
          items: {
            include: {
              inwardItem: {
                select: {
                  inwardEntryId: true,
                },
              },
            },
          },
        },
      });
      
      if (outwardItems?.items) {
        inwardEntryIds = [...new Set(outwardItems.items.map((item) => item.inwardItem.inwardEntryId))];
      }
    }

    if (inwardEntryIds.length === 0) {
      return { success: false, error: 'No related inward entries found' };
    }

    // Get the first (or primary) inward entry for the date
    const primaryInwardEntry = await prisma.inwardEntry.findFirst({
      where: {
        id: { in: inwardEntryIds },
      },
      orderBy: {
        inwardDate: 'asc', // Get the earliest inward date
      },
      select: {
        id: true,
        inwardDate: true,
      },
    });

    if (!primaryInwardEntry) {
      return { success: false, error: 'No inward entry found' };
    }

    // Directly query LaborAssignment table for ALL related inward labor
    const inwardLaborAssignments = await prisma.laborAssignment.findMany({
      where: {
        operationId: { in: inwardEntryIds },
        operationType: 'inward',
      },
      select: {
        calculatedWage: true,
      },
    });

    // Directly query LaborAssignment table for outward labor
    const outwardLaborAssignments = await prisma.laborAssignment.findMany({
      where: {
        operationId: outwardEntryId,
        operationType: 'outward',
      },
      select: {
        calculatedWage: true,
      },
    });

    // Calculate labor totals for verification
    const inwardLaborTotal = inwardLaborAssignments.reduce(
      (sum, la) => sum + la.calculatedWage,
      0
    );
    const outwardLaborTotal = outwardLaborAssignments.reduce(
      (sum, la) => sum + la.calculatedWage,
      0
    );

    return {
      success: true,
      inwardEntry: {
        id: primaryInwardEntry.id,
        inwardDate: primaryInwardEntry.inwardDate,
        laborAssignments: inwardLaborAssignments,
      },
      outwardLaborAssignments,
    };
  } catch (error) {
    console.error('Error fetching inward entry:', error);
    return { success: false, error: 'Failed to fetch inward entry' };
  }
}

export async function getBillingStats() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const [totalBills, monthlyBills, pendingBills, paidBills, partialBills] = await Promise.all([
      prisma.bill.aggregate({
        _sum: { totalAmount: true, paidAmount: true, balanceAmount: true },
        _count: true,
      }),
      prisma.bill.aggregate({
        _sum: { totalAmount: true },
        _count: true,
        where: {
          billDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
      prisma.bill.aggregate({
        _sum: { balanceAmount: true },
        _count: true,
        where: { paymentStatus: 'pending' },
      }),
      prisma.bill.aggregate({
        _sum: { totalAmount: true },
        _count: true,
        where: { paymentStatus: 'paid' },
      }),
      prisma.bill.aggregate({
        _sum: { totalAmount: true, paidAmount: true, balanceAmount: true },
        _count: true,
        where: { paymentStatus: 'partial' },
      }),
    ]);

    return {
      success: true,
      stats: {
        total: {
          amount: totalBills._sum.totalAmount || 0,
          paid: totalBills._sum.paidAmount || 0,
          balance: totalBills._sum.balanceAmount || 0,
          count: totalBills._count || 0,
        },
        monthly: {
          amount: monthlyBills._sum.totalAmount || 0,
          count: monthlyBills._count || 0,
        },
        pending: {
          balance: pendingBills._sum.balanceAmount || 0,
          count: pendingBills._count || 0,
        },
        paid: {
          amount: paidBills._sum.totalAmount || 0,
          count: paidBills._count || 0,
        },
        partial: {
          amount: partialBills._sum.totalAmount || 0,
          paid: partialBills._sum.paidAmount || 0,
          balance: partialBills._sum.balanceAmount || 0,
          count: partialBills._count || 0,
        },
      },
    };
  } catch (error) {
    console.error('Error fetching billing stats:', error);
    return { success: false, error: 'Failed to fetch billing stats' };
  }
}

