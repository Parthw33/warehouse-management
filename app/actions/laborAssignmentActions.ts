'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

/**
 * Assign labors to an operation (inward, outward, sample, assign location)
 * 
 * IMPORTANT: This function allows the same labor to be assigned to MULTIPLE DIFFERENT operations.
 * For example:
 * - Labor "Rajesh" can be assigned to Inward Entry INV-001 ✅
 * - Labor "Rajesh" can ALSO be assigned to Inward Entry INV-002 ✅
 * - Labor "Rajesh" can ALSO be assigned to Inward Entry INV-003 ✅
 * - But Labor "Rajesh" CANNOT be assigned to INV-001 twice ❌
 * 
 * The unique constraint is: @@unique([laborId, inwardEntryId])
 * This means: Same Labor + Same Entry = Blocked, but Same Labor + Different Entry = Allowed
 */
export async function assignLaborsToOperation(data: {
  operationType: string;
  operationId: string;
  operationRef: string;
  totalBoxes: number;
  laborAssignments: Array<{
    laborId: string;
    assignedBoxes: number;
  }>;
}) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { error: 'Unauthorized' };
    }

    const { operationType, operationId, operationRef, totalBoxes, laborAssignments } = data;

    // Validate total boxes match
    const totalAssigned = laborAssignments.reduce((sum, la) => sum + la.assignedBoxes, 0);
    if (totalAssigned !== totalBoxes) {
      return { error: 'Total assigned boxes must equal total boxes' };
    }

    // Check which labors are already assigned to THIS SPECIFIC operation
    // Note: Same labor CAN be assigned to DIFFERENT operations (different inward entries)
    // This check only prevents duplicate assignments to the SAME operation
    console.log(`[assignLaborsToOperation] Checking existing assignments for operationId: ${operationId}, operationType: ${operationType}`);
    
    const existingAssignments = await prisma.laborAssignment.findMany({
      where: {
        operationId, // This ensures we only check for THIS specific inward entry
        operationType,
      },
      select: {
        laborId: true,
      },
    });

    console.log(`[assignLaborsToOperation] Found ${existingAssignments.length} existing assignments for this operation`);

    const existingLaborIds = new Set(existingAssignments.map(a => a.laborId));
    
    // Filter out labors that are already assigned to THIS operation only
    const newAssignments = laborAssignments.filter(
      assignment => !existingLaborIds.has(assignment.laborId)
    );

    const alreadyAssignedLabors = laborAssignments.filter(
      assignment => existingLaborIds.has(assignment.laborId)
    );

    console.log(`[assignLaborsToOperation] New assignments to create: ${newAssignments.length}, Already assigned (will skip): ${alreadyAssignedLabors.length}`);

    if (newAssignments.length === 0) {
      if (alreadyAssignedLabors.length > 0) {
        return {
          error: `All selected labors are already assigned to this operation (${operationRef}).`,
          alreadyAssigned: alreadyAssignedLabors.length,
        };
      }
      return {
        error: 'No labors to assign',
      };
    }

    // Use transaction to ensure atomicity
    const assignments = await prisma.$transaction(async (tx) => {
      const created = [];
      
      for (const assignment of newAssignments) {
        const labor = await tx.labor.findUnique({
          where: { id: assignment.laborId },
          select: { perBoxRate: true, name: true },
        });

        if (!labor) {
          throw new Error(`Labor not found: ${assignment.laborId}`);
        }

        const calculatedWage = assignment.assignedBoxes * labor.perBoxRate;

        const newAssignment = await tx.laborAssignment.create({
          data: {
            operationType,
            operationId,
            operationRef,
            laborId: assignment.laborId,
            // For legacy support and Prisma relations, also set specific entry IDs
            ...(operationType === 'inward' ? { inwardEntryId: operationId } : {}),
            ...(operationType === 'outward' ? { outwardEntryId: operationId } : {}),
            totalBoxes,
            assignedBoxes: assignment.assignedBoxes,
            perBoxRate: labor.perBoxRate,
            calculatedWage,
            assignedBy: session.user.email,
            assignedDate: new Date(),
          },
        });
        
        created.push(newAssignment);
      }
      
      return created;
    });

    // Build response message
    let message = `Successfully assigned ${newAssignments.length} labor(s) to ${operationType}`;
    if (alreadyAssignedLabors.length > 0) {
      message += `. Note: ${alreadyAssignedLabors.length} labor(s) were already assigned and skipped.`;
    }

    revalidatePath('/dashboard/labors');
    revalidatePath('/inward');

    return {
      success: true,
      assignments,
      message,
      assignedCount: newAssignments.length,
      skippedCount: alreadyAssignedLabors.length,
    };
  } catch (error: any) {
    console.error('Error assigning labors:', error);
    return { error: error.message || 'Failed to assign labors' };
  }
}

// Check if labor assignments already exist for an operation
export async function checkExistingAssignments(operationId: string, operationType: string) {
  try {
    const count = await prisma.laborAssignment.count({
      where: {
        operationId,
        operationType,
      },
    });

    return { exists: count > 0, count };
  } catch (error: any) {
    console.error('Error checking existing assignments:', error);
    return { exists: false, count: 0, error: error.message };
  }
}

// Get labor assignments for an operation
export async function getLaborAssignments(operationId: string) {
  try {
    const assignments = await prisma.laborAssignment.findMany({
      where: { operationId },
      include: {
        labor: {
          select: {
            id: true,
            name: true,
            mobileNo: true,
            perBoxRate: true,
          },
        },
      },
      orderBy: { assignedDate: 'desc' },
    });

    return { success: true, assignments };
  } catch (error: any) {
    console.error('Error fetching labor assignments:', error);
    return { error: error.message || 'Failed to fetch labor assignments' };
  }
}

// Get all active labors for assignment
export async function getActiveLabors() {
  try {
    console.log('Fetching active labors from database...');
    
    const labors = await prisma.labor.findMany({
      where: { 
        isActive: true 
      },
      select: {
        id: true,
        name: true,
        mobileNo: true,
        perBoxRate: true,
        aadharCard: true,
      },
      orderBy: { name: 'asc' },
    });

    console.log(`Found ${labors.length} active labors:`, labors);
    
    if (labors.length === 0) {
      // Check if there are any labors at all
      const totalLabors = await prisma.labor.count();
      console.log(`Total labors in database: ${totalLabors}`);
      
      if (totalLabors > 0) {
        // There are labors but none are active, fetch all and activate them
        const allLabors = await prisma.labor.findMany({
          select: {
            id: true,
            name: true,
            mobileNo: true,
            perBoxRate: true,
            aadharCard: true,
            isActive: true,
          },
          orderBy: { name: 'asc' },
        });
        console.log('All labors (including inactive):', allLabors);
        
        // Update all labors to be active
        await prisma.labor.updateMany({
          where: {},
          data: { isActive: true },
        });
        
        console.log('Updated all labors to active status');
        
        // Fetch again
        const updatedLabors = await prisma.labor.findMany({
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            mobileNo: true,
            perBoxRate: true,
            aadharCard: true,
          },
          orderBy: { name: 'asc' },
        });
        
        return { success: true, labors: updatedLabors };
      }
    }

    return { success: true, labors };
  } catch (error: any) {
    console.error('Error fetching active labors:', error);
    return { success: false, error: error.message || 'Failed to fetch labors', labors: [] };
  }
}

// Update labor per-box rate
// Get all assignments for a specific labor (across all operations)
export async function getLaborAssignmentHistory(laborId: string) {
  try {
    const assignments = await prisma.laborAssignment.findMany({
      where: { laborId },
      include: {
        inwardEntry: {
          select: {
            invoiceNumber: true,
            customerName: true,
            inwardDate: true,
          },
        },
      },
      orderBy: { assignedDate: 'desc' },
    });

    return { success: true, assignments };
  } catch (error: any) {
    console.error('Error fetching labor assignment history:', error);
    return { error: error.message || 'Failed to fetch labor assignment history' };
  }
}

export async function updateLaborRate(laborId: string, perBoxRate: number) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Unauthorized' };
    }

    // Check if user is admin or superAdmin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (!user || !['admin', 'superAdmin'].includes(user.role)) {
      return { success: false, error: 'Only admins can update labor rates' };
    }

    // Validate rate
    if (perBoxRate < 0) {
      return { success: false, error: 'Rate must be positive' };
    }

    // Update labor rate
    const labor = await prisma.labor.update({
      where: { id: laborId },
      data: { 
        perBoxRate,
        updatedById: session.user.id,
      },
      select: {
        id: true,
        name: true,
        perBoxRate: true,
      },
    });

    revalidatePath('/dashboard/labors');

    return { 
      success: true, 
      labor,
      message: `Rate updated to ₹${perBoxRate}/box for ${labor.name}` 
    };
  } catch (error: any) {
    console.error('Error updating labor rate:', error);
    return { success: false, error: error.message || 'Failed to update labor rate' };
  }
}

// Get labor work summary for a period
export async function getLaborWorkSummary(laborId: string, periodFrom: Date, periodTo: Date) {
  try {
    const assignments = await prisma.laborAssignment.findMany({
      where: {
        laborId,
        assignedDate: {
          gte: periodFrom,
          lte: periodTo,
        },
        includedInBill: false, // Only unbilled work
      },
      orderBy: { assignedDate: 'asc' },
    });

    const totalBoxes = assignments.reduce((sum, a) => sum + a.assignedBoxes, 0);
    const totalWages = assignments.reduce((sum, a) => sum + a.calculatedWage, 0);

    return {
      success: true,
      summary: {
        laborId,
        totalBoxes,
        totalWages,
        assignmentCount: assignments.length,
        assignments,
      },
    };
  } catch (error: any) {
    console.error('Error fetching labor work summary:', error);
    return { error: error.message || 'Failed to fetch work summary' };
  }
}
