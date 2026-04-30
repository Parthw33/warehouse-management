'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export interface Labor {
  id: string;
  name: string;
  aadharCard: string;
  mobileNo: string;
  joinedAt: string;
  photograph?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function getLabors({
  page = 1,
  limit = 10,
  search = '',
  joinDateFrom,
  joinDateTo,
}: {
  page?: number;
  limit?: number;
  search?: string;
  joinDateFrom?: string;
  joinDateTo?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      throw new Error('Unauthorized');
    }

    const skip = (page - 1) * limit;
    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { aadharCard: { contains: search } },
        { mobileNo: { contains: search } },
      ];
    }
    if (joinDateFrom || joinDateTo) {
      where.joinedAt = {};
      if (joinDateFrom) {
        where.joinedAt.gte = new Date(joinDateFrom);
      }
      if (joinDateTo) {
        where.joinedAt.lte = new Date(joinDateTo);
      }
    }

    const [labors, total] = await Promise.all([
      prisma.labor.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.labor.count({ where }),
    ]);

    // Convert Buffer to base64 for photographs
    const laborsWithBase64Photos = labors.map((labor: any) => ({
      ...labor,
      photograph:
        labor.photograph && labor.photograph.length > 0
          ? `data:image/jpeg;base64,${Buffer.from(labor.photograph).toString('base64')}`
          : null,
    }));

    return {
      labors: laborsWithBase64Photos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    throw new Error(error.message || 'Failed to fetch labors');
  }
}

export async function createLabor({
  name,
  aadharCard,
  mobileNo,
  joinedAt,
  photographBase64,
}: {
  name: string;
  aadharCard: string;
  mobileNo: string;
  joinedAt: string; // YYYY-MM-DD
  photographBase64?: string; // data URL or raw base64
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    throw new Error('Unauthorized');
  }

  if (!name || !aadharCard || !mobileNo || !joinedAt) {
    throw new Error('All required fields must be provided');
  }

  const aadharRegex = /^\d{4}-\d{4}-\d{4}$/;
  if (!aadharRegex.test(aadharCard)) {
    throw new Error('Aadhar card must be in format: XXXX-XXXX-XXXX');
  }

  const mobileRegex = /^[6-9]\d{9}$/;
  if (!mobileRegex.test(mobileNo)) {
    throw new Error('Mobile number must be 10 digits starting with 6-9');
  }

  const existingAadhar = await prisma.labor.findFirst({ where: { aadharCard } });
  if (existingAadhar) {
    throw new Error('Aadhar card number already exists');
  }

  const existingMobile = await prisma.labor.findFirst({ where: { mobileNo } });
  if (existingMobile) {
    throw new Error('Mobile number already exists');
  }

  let photographBytes: Uint8Array<ArrayBuffer> | undefined;
  if (photographBase64) {
    try {
      const base64 = photographBase64.includes(',')
        ? photographBase64.split(',')[1]
        : photographBase64;
      const buf = Buffer.from(base64, 'base64');
      photographBytes = new Uint8Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
    } catch {
      // ignore invalid image
    }
  }

  const labor = await prisma.labor.create({
    data: {
      name,
      aadharCard,
      mobileNo,
      joinedAt: new Date(joinedAt),
      photograph: photographBytes,
      perBoxRate: 0, // Default rate, can be updated later
      isActive: true, // All new labors are active by default
      createdById: session.user.id,
    },
  });

  return { labor };
}

export async function updateLabor({
  id,
  name,
  aadharCard,
  mobileNo,
  joinedAt,
  photographBase64,
}: {
  id: string;
  name: string;
  aadharCard: string;
  mobileNo: string;
  joinedAt: string; // YYYY-MM-DD
  photographBase64?: string;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    throw new Error('Unauthorized');
  }

  const existing = await prisma.labor.findFirst({ where: { id } });
  if (!existing) {
    throw new Error('Labor not found');
  }

  const aadharRegex = /^\d{4}-\d{4}-\d{4}$/;
  if (!aadharRegex.test(aadharCard)) {
    throw new Error('Aadhar card must be in format: XXXX-XXXX-XXXX');
  }

  const mobileRegex = /^[6-9]\d{9}$/;
  if (!mobileRegex.test(mobileNo)) {
    throw new Error('Mobile number must be 10 digits starting with 6-9');
  }

  const existingAadhar = await prisma.labor.findFirst({
    where: { aadharCard, id: { not: id } },
  });
  if (existingAadhar) {
    throw new Error('Aadhar card number already exists');
  }

  const existingMobile = await prisma.labor.findFirst({
    where: { mobileNo, id: { not: id } },
  });
  if (existingMobile) {
    throw new Error('Mobile number already exists');
  }

  let photographBytes: Uint8Array<ArrayBuffer> | undefined;
  if (photographBase64) {
    try {
      const base64 = photographBase64.includes(',')
        ? photographBase64.split(',')[1]
        : photographBase64;
      const buf = Buffer.from(base64, 'base64');
      photographBytes = new Uint8Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer);
    } catch {
      // ignore invalid image
    }
  }

  const updateData: any = {
    name,
    aadharCard,
    mobileNo,
    joinedAt: new Date(joinedAt),
    updatedById: session.user.id,
  };
  if (photographBytes) {
    updateData.photograph = photographBytes;
  }

  const labor = await prisma.labor.update({ where: { id }, data: updateData });
  return { labor };
}

export async function deleteLabor(id: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    throw new Error('Unauthorized');
  }

  const existing = await prisma.labor.findFirst({ where: { id } });
  if (!existing) {
    throw new Error('Labor not found');
  }

  await prisma.labor.delete({ where: { id } });
  return { success: true };
}
