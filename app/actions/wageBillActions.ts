'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

// Generate unique bill number
async function generateBillNumber() {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const prefix = `WB-${year}${month}${day}`;

  // Find the last bill number for today
  const lastBill = await prisma.wageBill.findFirst({
    where: {
      billNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      billNumber: 'desc',
    },
  });

  let sequence = 1;
  if (lastBill) {
    const lastSequence = Number.parseInt(lastBill.billNumber.split('-').pop() || '0');
    sequence = lastSequence + 1;
  }

  return `${prefix}-${String(sequence).padStart(4, '0')}`;
}

// Create wage bill request (Manager)
export async function createWageBillRequest(data: {
  periodFrom: Date;
  periodTo: Date;
  laborIds: string[];
  notes?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { error: 'Unauthorized' };
    }

    // Check if user is manager, admin, or superAdmin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, role: true, name: true },
    });

    if (!user || !['manager', 'admin', 'superAdmin'].includes(user.role)) {
      return { error: 'Only managers, admins, and super admins can create wage bill requests' };
    }

    const { periodFrom, periodTo, laborIds, notes } = data;

    // Get work summary for each labor
    const laborSummaries = await Promise.all(
      laborIds.map(async (laborId) => {
        const labor = await prisma.labor.findUnique({
          where: { id: laborId },
          select: { name: true, mobileNo: true, perBoxRate: true },
        });

        if (!labor) throw new Error(`Labor not found: ${laborId}`);

        const assignments = await prisma.laborAssignment.findMany({
          where: {
            laborId,
            assignedDate: {
              gte: new Date(periodFrom),
              lte: new Date(periodTo),
            },
            includedInBill: false,
          },
        });

        const totalBoxes = assignments.reduce((sum, a) => sum + a.assignedBoxes, 0);
        const calculatedWage = totalBoxes * labor.perBoxRate;

        const workDates = [...new Set(assignments.map((a) => a.assignedDate.toISOString().split('T')[0]))];
        const operationRefs = assignments.map((a) => a.operationRef).filter(Boolean);

        return {
          laborId,
          laborName: labor.name,
          laborMobile: labor.mobileNo,
          totalBoxes,
          perBoxRate: labor.perBoxRate,
          calculatedWage,
          workDates: JSON.stringify(workDates),
          operationRefs: JSON.stringify(operationRefs),
          assignmentIds: assignments.map((a) => a.id),
        };
      })
    );

    // Filter out labors with no work
    const validSummaries = laborSummaries.filter((s) => s.totalBoxes > 0);

    if (validSummaries.length === 0) {
      return { error: 'No unbilled work found for selected labors in this period' };
    }

    const totalLabors = validSummaries.length;
    const totalBoxes = validSummaries.reduce((sum, s) => sum + s.totalBoxes, 0);
    const totalWages = validSummaries.reduce((sum, s) => sum + s.calculatedWage, 0);

    // Generate bill number
    const billNumber = await generateBillNumber();

    // Create wage bill with items in a transaction
    const wageBill = await prisma.$transaction(async (tx) => {
      // Create the bill
      const bill = await tx.wageBill.create({
        data: {
          billNumber,
          requestedBy: session.user.id || '',
          requestedByName: user.name || session.user.name || session.user.email || 'Unknown',
          periodFrom: new Date(periodFrom),
          periodTo: new Date(periodTo),
          totalLabors,
          totalBoxes,
          totalWages,
          notes,
        },
      });

      // Create bill items
      await Promise.all(
        validSummaries.map((summary) =>
          tx.wageBillItem.create({
            data: {
              wageBillId: bill.id,
              laborId: summary.laborId,
              laborName: summary.laborName,
              laborMobile: summary.laborMobile,
              totalBoxes: summary.totalBoxes,
              perBoxRate: summary.perBoxRate,
              calculatedWage: summary.calculatedWage,
              workDates: summary.workDates,
              operationRefs: summary.operationRefs,
            },
          })
        )
      );

      // Mark assignments as included in bill
      await Promise.all(
        validSummaries.flatMap((summary) =>
          summary.assignmentIds.map((assignmentId) =>
            tx.laborAssignment.update({
              where: { id: assignmentId },
              data: {
                includedInBill: true,
                wageBillId: bill.id,
              },
            })
          )
        )
      );

      return bill;
    });

    revalidatePath('/dashboard/wage-bills');
    revalidatePath('/dashboard/labors');

    return {
      success: true,
      wageBill,
      message: `Wage bill ${billNumber} created successfully`,
    };
  } catch (error: any) {
    console.error('Error creating wage bill:', error);
    return { error: error.message || 'Failed to create wage bill' };
  }
}

// Get wage bills (with filters)
export async function getWageBills(filters?: {
  status?: string;
  requestedBy?: string;
  fromDate?: Date;
  toDate?: Date;
}) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { error: 'Unauthorized' };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true, id: true },
    });

    if (!user) {
      return { error: 'User not found' };
    }

    const where: any = {};

    // Managers can only see their own bills
    if (user.role === 'manager') {
      where.requestedBy = user.id;
    }

    // Apply filters
    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.requestedBy && (user.role === 'admin' || user.role === 'superAdmin')) {
      where.requestedBy = filters.requestedBy;
    }
    if (filters?.fromDate || filters?.toDate) {
      where.requestDate = {};
      if (filters.fromDate) where.requestDate.gte = new Date(filters.fromDate);
      if (filters.toDate) where.requestDate.lte = new Date(filters.toDate);
    }

    const wageBills = await prisma.wageBill.findMany({
      where,
      include: {
        items: {
          include: {
            labor: {
              select: {
                name: true,
                mobileNo: true,
              },
            },
          },
        },
      },
      orderBy: { requestDate: 'desc' },
    });

    return { success: true, wageBills };
  } catch (error: any) {
    console.error('Error fetching wage bills:', error);
    return { error: error.message || 'Failed to fetch wage bills' };
  }
}

// Get single wage bill details
export async function getWageBillById(billId: string) {
  try {
    const wageBill = await prisma.wageBill.findUnique({
      where: { id: billId },
      include: {
        items: {
          include: {
            labor: {
              select: {
                name: true,
                mobileNo: true,
                aadharCard: true,
              },
            },
          },
        },
      },
    });

    if (!wageBill) {
      return { error: 'Wage bill not found' };
    }

    return { success: true, wageBill };
  } catch (error: any) {
    console.error('Error fetching wage bill:', error);
    return { error: error.message || 'Failed to fetch wage bill' };
  }
}

// Approve wage bill (Admin/SuperAdmin)
export async function approveWageBill(billId: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { error: 'Unauthorized' };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true, name: true, id: true },
    });

    if (!user || (user.role !== 'admin' && user.role !== 'superAdmin')) {
      return { error: 'Only admins can approve wage bills' };
    }

    const wageBill = await prisma.wageBill.update({
      where: { id: billId },
      data: {
        status: 'approved',
        approvedBy: user.id,
        approvedByName: user.name || session.user.name || session.user.email,
        approvalDate: new Date(),
      },
      include: {
        items: true,
      },
    });

    revalidatePath('/dashboard/wage-bills');
    revalidatePath('/dashboard/approvals');

    return {
      success: true,
      wageBill,
      message: `Wage bill ${wageBill.billNumber} approved successfully`,
    };
  } catch (error: any) {
    console.error('Error approving wage bill:', error);
    return { error: error.message || 'Failed to approve wage bill' };
  }
}

// Reject wage bill (Admin/SuperAdmin)
export async function rejectWageBill(billId: string, reason: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { error: 'Unauthorized' };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true, name: true, id: true },
    });

    if (!user || (user.role !== 'admin' && user.role !== 'superAdmin')) {
      return { error: 'Only admins can reject wage bills' };
    }

    // Get the bill to unmark assignments
    const bill = await prisma.wageBill.findUnique({
      where: { id: billId },
      include: { items: true },
    });

    if (!bill) {
      return { error: 'Wage bill not found' };
    }

    // Update bill and unmark assignments in transaction
    await prisma.$transaction(async (tx) => {
      // Update bill status
      await tx.wageBill.update({
        where: { id: billId },
        data: {
          status: 'rejected',
          rejectedBy: user.id,
          rejectedByName: user.name || session.user.name || session.user.email,
          rejectionDate: new Date(),
          rejectionReason: reason,
        },
      });

      // Unmark labor assignments so they can be included in future bills
      await tx.laborAssignment.updateMany({
        where: { wageBillId: billId },
        data: {
          includedInBill: false,
          wageBillId: null,
        },
      });
    });

    revalidatePath('/dashboard/wage-bills');
    revalidatePath('/dashboard/approvals');

    return {
      success: true,
      message: `Wage bill ${bill.billNumber} rejected`,
    };
  } catch (error: any) {
    console.error('Error rejecting wage bill:', error);
    return { error: error.message || 'Failed to reject wage bill' };
  }
}

// Get pending approvals count (for notifications)
export async function getPendingApprovalsCount() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { error: 'Unauthorized' };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (!user || (user.role !== 'admin' && user.role !== 'superAdmin')) {
      return { count: 0 };
    }

    const count = await prisma.wageBill.count({
      where: { status: 'pending' },
    });

    return { success: true, count };
  } catch (error: any) {
    console.error('Error fetching pending approvals count:', error);
    return { error: error.message || 'Failed to fetch count' };
  }
}

