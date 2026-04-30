'use server';

import { prisma } from '@/lib/prisma';

// Get single inward entry by ID
export async function getInwardEntryById(id: string) {
  try {
    const entry = await prisma.inwardEntry.findUnique({
      where: { id },
      include: {
        items: true,
        warehouse: {
          select: {
            name: true,
            location: true,
            gstin: true,
            contactNumber: true,
          },
        },
      },
    });

    if (!entry) {
      return { success: false, error: 'Inward entry not found' };
    }

    return { success: true, entry };
  } catch (error) {
    console.error('Error fetching inward entry:', error);
    return { success: false, error: 'Failed to fetch inward entry' };
  }
}

// Get single sample inward receipt by ID
export async function getSampleInwardReceiptById(id: string) {
  try {
    const receipt = await prisma.sampleInwardReceipt.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!receipt) {
      return { success: false, error: 'Sample inward receipt not found' };
    }

    return { success: true, receipt };
  } catch (error) {
    console.error('Error fetching sample inward receipt:', error);
    return { success: false, error: 'Failed to fetch sample inward receipt' };
  }
}

// Get single sample outward receipt by ID
export async function getSampleOutwardReceiptById(id: string) {
  try {
    const receipt = await prisma.sampleOutwardReceipt.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!receipt) {
      return { success: false, error: 'Sample outward receipt not found' };
    }

    return { success: true, receipt };
  } catch (error) {
    console.error('Error fetching sample outward receipt:', error);
    return { success: false, error: 'Failed to fetch sample outward receipt' };
  }
}

// Get single outward entry by ID
export async function getOutwardEntryById(id: string) {
  try {
    const entry = await prisma.outwardEntry.findUnique({
      where: { id },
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
      },
    });

    if (!entry) {
      return { success: false, error: 'Outward entry not found' };
    }

    return { success: true, entry };
  } catch (error) {
    console.error('Error fetching outward entry:', error);
    return { success: false, error: 'Failed to fetch outward entry' };
  }
}

export interface DashboardStats {
  inward: {
    total: number;
    thisMonth: number;
    totalWeight: number;
    totalBoxes: number;
  };
  sampleInward: {
    total: number;
    thisMonth: number;
    totalWeight: number;
    totalItems: number;
  };
  sampleOutward: {
    total: number;
    thisMonth: number;
    totalWeight: number;
    totalItems: number;
  };
  outward: {
    total: number;
    thisMonth: number;
    totalWeight: number;
    totalBoxes: number;
  };
}

export async function getDashboardStats() {
  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get Inward Entry stats
    const inwardTotal = await prisma.inwardEntry.count();
    const inwardThisMonth = await prisma.inwardEntry.count({
      where: {
        createdAt: {
          gte: firstDayOfMonth,
        },
      },
    });

    const inwardItems = await prisma.inwardItem.aggregate({
      _sum: {
        quantity: true,
        totalWeight: true,
      },
    });

    // Get Sample Inward stats
    const sampleInwardTotal = await prisma.sampleInwardReceipt.count();
    const sampleInwardThisMonth = await prisma.sampleInwardReceipt.count({
      where: {
        createdAt: {
          gte: firstDayOfMonth,
        },
      },
    });

    const sampleInwardItems = await prisma.sampleInwardItem.aggregate({
      _sum: {
        totalSampleWeightIn: true,
      },
    });

    const sampleInwardItemCount = await prisma.sampleInwardItem.count();

    // Get Sample Outward stats
    const sampleOutwardTotal = await prisma.sampleOutwardReceipt.count();
    const sampleOutwardThisMonth = await prisma.sampleOutwardReceipt.count({
      where: {
        createdAt: {
          gte: firstDayOfMonth,
        },
      },
    });

    const sampleOutwardItems = await prisma.sampleOutwardItem.aggregate({
      _sum: {
        totalSampleWeight: true,
      },
    });

    const sampleOutwardItemCount = await prisma.sampleOutwardItem.count();

    // Get Outward Entry stats
    const outwardTotal = await prisma.outwardEntry.count();
    const outwardThisMonth = await prisma.outwardEntry.count({
      where: {
        createdAt: {
          gte: firstDayOfMonth,
        },
      },
    });

    const outwardAggregate = await prisma.outwardEntry.aggregate({
      _sum: {
        totalBoxes: true,
        totalWeight: true,
      },
    });

    const stats: DashboardStats = {
      inward: {
        total: inwardTotal,
        thisMonth: inwardThisMonth,
        totalWeight: inwardItems._sum.totalWeight || 0,
        totalBoxes: inwardItems._sum.quantity || 0,
      },
      sampleInward: {
        total: sampleInwardTotal,
        thisMonth: sampleInwardThisMonth,
        totalWeight: sampleInwardItems._sum.totalSampleWeightIn || 0,
        totalItems: sampleInwardItemCount,
      },
      sampleOutward: {
        total: sampleOutwardTotal,
        thisMonth: sampleOutwardThisMonth,
        totalWeight: sampleOutwardItems._sum.totalSampleWeight || 0,
        totalItems: sampleOutwardItemCount,
      },
      outward: {
        total: outwardTotal,
        thisMonth: outwardThisMonth,
        totalWeight: outwardAggregate._sum.totalWeight || 0,
        totalBoxes: outwardAggregate._sum.totalBoxes || 0,
      },
    };

    return { success: true, stats };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return { success: false, error: 'Failed to fetch dashboard stats' };
  }
}

// Get detailed inward entries
export async function getInwardEntries(
  page = 1,
  limit = 20,
  search = '',
  fromDate = '',
  toDate = ''
) {
  try {
    const skip = (page - 1) * limit;

    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Date range filter
    if (fromDate || toDate) {
      where.inwardDate = {};
      if (fromDate) {
        where.inwardDate.gte = new Date(fromDate);
      }
      if (toDate) {
        const endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
        where.inwardDate.lte = endDate;
      }
    }

    const [entries, total] = await Promise.all([
      prisma.inwardEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          items: true,
          warehouse: {
            select: {
              name: true,
            },
          },
        },
      }),
      prisma.inwardEntry.count({ where }),
    ]);

    return {
      success: true,
      entries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching inward entries:', error);
    return { success: false, error: 'Failed to fetch inward entries' };
  }
}

// Get detailed sample inward receipts
export async function getSampleInwardReceipts(
  page = 1,
  limit = 20,
  search = '',
  fromDate = '',
  toDate = ''
) {
  try {
    const skip = (page - 1) * limit;

    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { receiptNo: { contains: search, mode: 'insensitive' } },
        { traderName: { contains: search, mode: 'insensitive' } },
        { vehicleNo: { contains: search, mode: 'insensitive' } },
        { outwardReceiptNo: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Date range filter
    if (fromDate || toDate) {
      where.date = {};
      if (fromDate) {
        where.date.gte = new Date(fromDate);
      }
      if (toDate) {
        const endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
        where.date.lte = endDate;
      }
    }

    const [receipts, total] = await Promise.all([
      prisma.sampleInwardReceipt.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          items: true,
        },
      }),
      prisma.sampleInwardReceipt.count({ where }),
    ]);

    return {
      success: true,
      receipts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching sample inward receipts:', error);
    return { success: false, error: 'Failed to fetch sample inward receipts' };
  }
}

// Get detailed sample outward receipts
export async function getSampleOutwardReceipts(
  page = 1,
  limit = 20,
  search = '',
  fromDate = '',
  toDate = ''
) {
  try {
    const skip = (page - 1) * limit;

    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { receiptNo: { contains: search, mode: 'insensitive' } },
        { traderName: { contains: search, mode: 'insensitive' } },
        { vehicleNo: { contains: search, mode: 'insensitive' } },
        { destination: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Date range filter
    if (fromDate || toDate) {
      where.date = {};
      if (fromDate) {
        where.date.gte = new Date(fromDate);
      }
      if (toDate) {
        const endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
        where.date.lte = endDate;
      }
    }

    const [receipts, total] = await Promise.all([
      prisma.sampleOutwardReceipt.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          items: true,
        },
      }),
      prisma.sampleOutwardReceipt.count({ where }),
    ]);

    return {
      success: true,
      receipts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching sample outward receipts:', error);
    return { success: false, error: 'Failed to fetch sample outward receipts' };
  }
}

// Get detailed outward entries
export async function getOutwardEntries(
  page = 1,
  limit = 20,
  search = '',
  fromDate = '',
  toDate = ''
) {
  try {
    const skip = (page - 1) * limit;

    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { receiptNumber: { contains: search, mode: 'insensitive' } },
        { partyName: { contains: search, mode: 'insensitive' } },
        { vehicleNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Date range filter
    if (fromDate || toDate) {
      where.outwardDate = {};
      if (fromDate) {
        where.outwardDate.gte = new Date(fromDate);
      }
      if (toDate) {
        const endDate = new Date(toDate);
        endDate.setHours(23, 59, 59, 999);
        where.outwardDate.lte = endDate;
      }
    }

    const [entries, total] = await Promise.all([
      prisma.outwardEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          items: true,
          dealer: {
            select: {
              name: true,
              mobile: true,
            },
          },
          warehouse: {
            select: {
              name: true,
              location: true,
            },
          },
          createdBy: {
            select: {
              name: true,
            },
          },
        },
      }),
      prisma.outwardEntry.count({ where }),
    ]);

    return {
      success: true,
      entries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error('Error fetching outward entries:', error);
    return { success: false, error: 'Failed to fetch outward entries' };
  }
}
