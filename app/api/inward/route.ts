import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST - Create new inward entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { customerName, mobile, inwardDate, items } = body;

    // Validate required fields (removed invoiceNumber from validation)
    if (!customerName || !mobile || !inwardDate || !items?.length) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate mobile number
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile)) {
      return NextResponse.json(
        { error: 'Invalid mobile number' },
        { status: 400 }
      );
    }

    // Validate items
    for (const item of items) {
      if (!item.type || !item.marking || !item.quantity || !item.weight) {
        return NextResponse.json(
          { error: 'Invalid item data' },
          { status: 400 }
        );
      }
      if (item.quantity <= 0 || item.weight <= 0) {
        return NextResponse.json(
          { error: 'Quantity and weight must be positive' },
          { status: 400 }
        );
      }
    }

    // Generate invoice number with proper serial
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yy = String(now.getFullYear()).slice(-2);
    const dateKey = `${dd}${mm}${yy}`;

    // Get the latest invoice number for today to determine next serial
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    const latestToday = await prisma.inwardEntry.findFirst({
      where: {
        createdAt: {
          gte: todayStart,
          lt: todayEnd
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    let serialNumber = 1;
    if (latestToday && latestToday.invoiceNumber.startsWith(`INV-${dateKey}-`)) {
      // Extract serial from existing invoice: INV-110725-000001
      const lastSerial = latestToday.invoiceNumber.split('-')[2];
      serialNumber = parseInt(lastSerial) + 1;
    }

    const serialStr = String(serialNumber).padStart(6, "0");
    const generatedInvoiceNumber = `INV-${dateKey}-${serialStr}`;

    // Create inward entry with proper field mapping
    const inwardEntry = await prisma.inwardEntry.create({
      data: {
        invoiceNumber: generatedInvoiceNumber,
        customerName,
        mobile,
        inwardDate: new Date(inwardDate),
        items: {
          create: items.map((item: any) => ({
            type: item.type,
            marking: item.marking,
            quantity: Number(item.quantity),
            weightPerUnit: Number(item.weight),
            totalWeight: Number(item.quantity) * Number(item.weight),
            note: item.note || null
          }))
        }
      },
      include: { items: true }
    });

    return NextResponse.json({ success: true, data: inwardEntry });

  } catch (error: any) {
    // Removed console.error - no logging
    return NextResponse.json(
      { error: error.message || 'Database operation failed' },
      { status: 500 }
    );
  }
}

// GET - Fetch inward entries
export async function GET(request: NextRequest) {
  try {
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search } }
      ];
    }

    // Get total count
    const total = await prisma.inwardEntry.count({ where });

    // Get entries
    const entries = await prisma.inwardEntry.findMany({
      where,
      include: {
        items: true
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });

    return NextResponse.json({
      success: true,
      data: entries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    // Removed console.error - no logging
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}