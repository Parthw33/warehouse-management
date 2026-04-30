import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// --- GET Handler ---
export async function GET(request: Request, context: { params: Promise<{ invoiceNumber: string }> }) {
  const { invoiceNumber } = await context.params;

  try {
    if (!invoiceNumber) {
      return NextResponse.json({ message: 'Invoice number is required' }, { status: 400 });
    }

    const entry = await prisma.inwardEntry.findUnique({
      where: { invoiceNumber },
      include: {
        items: {
          include: {
            inwardLocation: true,
          },
        },
      },
    });

    if (!entry) {
      return NextResponse.json({ message: 'Invoice not found' }, { status: 404 });
    }

    const response = {
      farmerName: entry.customerName,
      mobileNo: entry.mobile,
      date: entry.inwardDate?.toISOString().split('T')[0] || 'N/A',
      items: entry.items.map((item) => ({
        id: item.id,
        marking: item.marking,
        quantity: item.quantity,
        weightPerQty: item.weightPerUnit,
        totalWeight: item.quantity * (item.weightPerUnit || 0),
        note: item.note,
        inwardLocation: item.inwardLocation || null,
      })),
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('GET invoice error:', error);
    return NextResponse.json({ message: 'Failed to fetch invoice' }, { status: 500 });
  }
}

// --- PUT Handler ---
export async function PUT(request: Request, context: { params: Promise<{ invoiceNumber: string }> }) {
  const { invoiceNumber } = await context.params;

  try {
    const body = await request.json();

    if (!invoiceNumber) {
      return NextResponse.json({ message: 'Invoice number is required' }, { status: 400 });
    }

    if (!Array.isArray(body.items)) {
      return NextResponse.json({ message: 'Items array is required' }, { status: 400 });
    }

    for (const updatedItem of body.items) {
      const { inwardLocation, ...itemData } = updatedItem;

      if (inwardLocation && inwardLocation.floor && inwardLocation.chamber && inwardLocation.row && inwardLocation.column) {
        // Check if location is already taken by another item
        const existing = await prisma.inwardLocation.findFirst({
          where: {
            floor: inwardLocation.floor,
            chamber: inwardLocation.chamber,
            row: inwardLocation.row,
            column: inwardLocation.column,
            NOT: { inwardItemId: itemData.id },
          },
        });

        if (existing) {
          return NextResponse.json({
            message: `Location ${inwardLocation.floor}/${inwardLocation.chamber}/${inwardLocation.row}${inwardLocation.column} is already occupied. Please choose a different location.`,
          }, { status: 409 });
        }

        // Check if this item already has a location
        const existingLocation = await prisma.inwardLocation.findUnique({
          where: { inwardItemId: itemData.id }
        });

        if (existingLocation) {
          // Update existing location
          await prisma.inwardLocation.update({
            where: { inwardItemId: itemData.id },
            data: {
              floor: inwardLocation.floor,
              chamber: inwardLocation.chamber,
              row: inwardLocation.row,
              column: inwardLocation.column,
            },
          });
        } else {
          // Create new location
          await prisma.inwardLocation.create({
            data: {
              floor: inwardLocation.floor,
              chamber: inwardLocation.chamber,
              row: inwardLocation.row,
              column: inwardLocation.column,
              inwardItem: { connect: { id: itemData.id } },
              inwardInventoryRecord: { connect: { id: itemData.id } },
            },
          });
        }
      } else {
        // Remove location if invalid or null
        await prisma.inwardLocation.deleteMany({
          where: { inwardItemId: itemData.id },
        });
      }

      // Update item info
      await prisma.inwardItem.update({
        where: { id: itemData.id },
        data: {
          marking: itemData.marking,
          quantity: itemData.quantity,
          weightPerUnit: itemData.weightPerQty,
          totalWeight: itemData.quantity * (itemData.weightPerQty || 0),
          note: itemData.note,
        },
      });
    }

    return NextResponse.json({ message: 'Items updated successfully' }, { status: 200 });

  } catch (error) {
    console.error('PUT update error:', error);
    return NextResponse.json({ message: 'Failed to update invoice items' }, { status: 500 });
  }
}
