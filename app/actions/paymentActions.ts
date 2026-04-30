'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { PaymentType, PaymentCategory } from '@prisma/client';

// Check if user has payment management access (Admin/Accountant)
async function checkPaymentAccess() {
  const session = await auth();
  if (!session?.user?.email) {
    return { authorized: false, error: 'Not authenticated' };
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user) {
    return { authorized: false, error: 'User not found' };
  }

  const allowedRoles = ['admin', 'superAdmin'];
  if (!allowedRoles.includes(user.role)) {
    return { authorized: false, error: 'Access denied. Admin/Accountant only.' };
  }

  return { authorized: true, user };
}

interface CreatePaymentInput {
  category: 'Inward' | 'Outward';
  transactionId: string;
  transactionRef: string;
  transactionDate: Date;
  customerName: string;
  transactionAmount?: number;
  paymentType: 'Cash' | 'UPI' | 'NetBanking' | 'Cheque';
  paymentDate: Date;
  amount: number;
  notes?: string;
  transactionId_UPI?: string;
  utrNumber?: string;
  chequeNumber?: string;
}

export async function createPayment(input: CreatePaymentInput) {
  try {
    const access = await checkPaymentAccess();
    if (!access.authorized || !access.user) {
      return { success: false, error: access.error };
    }

    // Validate payment type specific fields
    if (input.paymentType === 'UPI' && !input.transactionId_UPI) {
      return { success: false, error: 'Transaction ID is required for UPI payments' };
    }
    if (input.paymentType === 'NetBanking' && !input.utrNumber) {
      return { success: false, error: 'UTR Number is required for Net Banking payments' };
    }
    if (input.paymentType === 'Cheque' && !input.chequeNumber) {
      return { success: false, error: 'Cheque Number is required for Cheque payments' };
    }

    const payment = await prisma.payment.create({
      data: {
        category: input.category as PaymentCategory,
        transactionType: input.category.toLowerCase(),
        transactionId: input.transactionId,
        transactionRef: input.transactionRef,
        transactionDate: new Date(input.transactionDate),
        customerName: input.customerName,
        transactionAmount: input.transactionAmount,
        paymentType: input.paymentType as PaymentType,
        paymentDate: new Date(input.paymentDate),
        amount: input.amount,
        notes: input.notes,
        transactionId_UPI: input.transactionId_UPI,
        utrNumber: input.utrNumber,
        chequeNumber: input.chequeNumber,
        createdBy: access.user.id,
        createdByName: access.user.name || access.user.email || 'Unknown',
      },
    });

    return { success: true, payment };
  } catch (error) {
    console.error('Error creating payment:', error);
    return { success: false, error: 'Failed to create payment' };
  }
}

interface UpdatePaymentInput {
  id: string;
  paymentType: 'Cash' | 'UPI' | 'NetBanking' | 'Cheque';
  paymentDate: Date;
  amount: number;
  notes?: string;
  transactionId_UPI?: string;
  utrNumber?: string;
  chequeNumber?: string;
}

export async function updatePayment(input: UpdatePaymentInput) {
  try {
    const access = await checkPaymentAccess();
    if (!access.authorized || !access.user) {
      return { success: false, error: access.error };
    }

    // Validate payment type specific fields
    if (input.paymentType === 'UPI' && !input.transactionId_UPI) {
      return { success: false, error: 'Transaction ID is required for UPI payments' };
    }
    if (input.paymentType === 'NetBanking' && !input.utrNumber) {
      return { success: false, error: 'UTR Number is required for Net Banking payments' };
    }
    if (input.paymentType === 'Cheque' && !input.chequeNumber) {
      return { success: false, error: 'Cheque Number is required for Cheque payments' };
    }

    const payment = await prisma.payment.update({
      where: { id: input.id },
      data: {
        paymentType: input.paymentType as PaymentType,
        paymentDate: new Date(input.paymentDate),
        amount: input.amount,
        notes: input.notes,
        transactionId_UPI: input.transactionId_UPI,
        utrNumber: input.utrNumber,
        chequeNumber: input.chequeNumber,
        updatedBy: access.user.id,
        updatedByName: access.user.name || access.user.email || 'Unknown',
      },
    });

    return { success: true, payment };
  } catch (error) {
    console.error('Error updating payment:', error);
    return { success: false, error: 'Failed to update payment' };
  }
}

export async function deletePayment(id: string) {
  try {
    const access = await checkPaymentAccess();
    if (!access.authorized) {
      return { success: false, error: access.error };
    }

    await prisma.payment.delete({
      where: { id },
    });

    return { success: true };
  } catch (error) {
    console.error('Error deleting payment:', error);
    return { success: false, error: 'Failed to delete payment' };
  }
}

export async function getPayments(
  page = 1,
  limit = 10,
  search = '',
  category = '',
  fromDate = '',
  toDate = ''
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const skip = (page - 1) * limit;

    const where: {
      AND?: Array<{
        OR?: Array<{
          customerName?: { contains: string; mode: 'insensitive' };
          transactionRef?: { contains: string; mode: 'insensitive' };
          notes?: { contains: string; mode: 'insensitive' };
        }>;
        category?: PaymentCategory;
        paymentDate?: { gte?: Date; lte?: Date };
      }>;
    } = {};

    const conditions = [];

    if (search) {
      conditions.push({
        OR: [
          { customerName: { contains: search, mode: 'insensitive' as const } },
          { transactionRef: { contains: search, mode: 'insensitive' as const } },
          { notes: { contains: search, mode: 'insensitive' as const } },
        ],
      });
    }

    if (category) {
      conditions.push({ category: category as PaymentCategory });
    }

    if (fromDate && toDate) {
      conditions.push({
        paymentDate: {
          gte: new Date(fromDate),
          lte: new Date(toDate),
        },
      });
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { paymentDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      success: true,
      payments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching payments:', error);
    return { success: false, error: 'Failed to fetch payments' };
  }
}

export async function getPaymentById(id: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const payment = await prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      return { success: false, error: 'Payment not found' };
    }

    return { success: true, payment };
  } catch (error) {
    console.error('Error fetching payment:', error);
    return { success: false, error: 'Failed to fetch payment' };
  }
}

export async function getPaymentsByTransaction(
  transactionType: 'inward' | 'outward',
  transactionId: string
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const payments = await prisma.payment.findMany({
      where: {
        transactionType,
        transactionId,
      },
      orderBy: { paymentDate: 'desc' },
    });

    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

    return {
      success: true,
      payments,
      totalPaid,
      count: payments.length,
    };
  } catch (error) {
    console.error('Error fetching transaction payments:', error);
    return { success: false, error: 'Failed to fetch transaction payments' };
  }
}

export async function getPaymentStats() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: 'Not authenticated' };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const [
      totalPayments,
      totalInwardPayments,
      totalOutwardPayments,
      monthlyPayments,
      cashPayments,
      upiPayments,
      netBankingPayments,
      chequePayments,
    ] = await Promise.all([
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { category: 'Inward' },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { category: 'Outward' },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: {
          paymentDate: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { paymentType: 'Cash' },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { paymentType: 'UPI' },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { paymentType: 'NetBanking' },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { paymentType: 'Cheque' },
      }),
    ]);

    return {
      success: true,
      stats: {
        total: {
          amount: totalPayments._sum.amount || 0,
          count: totalPayments._count || 0,
        },
        inward: {
          amount: totalInwardPayments._sum.amount || 0,
          count: totalInwardPayments._count || 0,
        },
        outward: {
          amount: totalOutwardPayments._sum.amount || 0,
          count: totalOutwardPayments._count || 0,
        },
        monthly: {
          amount: monthlyPayments._sum.amount || 0,
          count: monthlyPayments._count || 0,
        },
        byType: {
          cash: {
            amount: cashPayments._sum.amount || 0,
            count: cashPayments._count || 0,
          },
          upi: {
            amount: upiPayments._sum.amount || 0,
            count: upiPayments._count || 0,
          },
          netBanking: {
            amount: netBankingPayments._sum.amount || 0,
            count: netBankingPayments._count || 0,
          },
          cheque: {
            amount: chequePayments._sum.amount || 0,
            count: chequePayments._count || 0,
          },
        },
      },
    };
  } catch (error) {
    console.error('Error fetching payment stats:', error);
    return { success: false, error: 'Failed to fetch payment stats' };
  }
}


