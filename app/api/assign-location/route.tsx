import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { invoiceNumber, location } = body;

    const { warehouseId, floor, chamber, row, column } = location;

    // Validate required fields
    if (!invoiceNumber || !warehouseId || !floor || !chamber || !row || !column) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Check if the location is already occupied
    const existingLocation = await prisma.inwardLocation.findFirst({
      where: {
        floor,
        chamber,
        row,
        column,
      },
    });

    if (existingLocation) {
      return NextResponse.json(
        {
          error: `Location ${floor}/${chamber}/${row}${column} is already occupied. Please choose a different location.`,
          status: 409,
        },
        { status: 409 }
      );
    }

    // Find the inward entry by invoice number
    const inwardEntry = await prisma.inwardEntry.findUnique({
      where: { invoiceNumber },
      include: {
        items: {
          include: {
            inwardLocation: true,
          },
        },
      },
    });

    if (!inwardEntry) {
      return NextResponse.json(
        { error: 'Inward entry not found for this invoice number' },
        { status: 404 }
      );
    }

    // Update the inward entry with warehouse information
    await prisma.inwardEntry.update({
      where: { invoiceNumber },
      data: {
        warehouseId,
      },
    });

    // For each item in the inward entry, create or update location
    const locationUpdates = inwardEntry.items.map(async (item: any) => {
      // Check if item already has a location
      const existingItemLocation = await prisma.inwardLocation.findUnique({
        where: { inwardItemId: item.id },
      });

      if (existingItemLocation) {
        // Update existing location
        return prisma.inwardLocation.update({
          where: { id: existingItemLocation.id },
          data: {
            floor,
            chamber,
            row,
            column,
          },
        });
      } else {
        // Create new location
        return prisma.inwardLocation.create({
          data: {
            floor,
            chamber,
            row,
            column,
            inwardItemId: item.id,
            inwardInventoryRecordId: item.id, // Assuming 1:1 relationship for now
          },
        });
      }
    });

    await Promise.all(locationUpdates);

    // Get warehouse name for response
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseId },
      select: { name: true },
    });

    return NextResponse.json({
      success: true,
      message: `Location ${floor}/${chamber}/${row}${column} assigned successfully to invoice ${invoiceNumber}`,
      data: {
        warehouseId,
        warehouseName: warehouse?.name || 'Unknown',
        floor,
        chamber,
        row,
        column,
      },
    });
  } catch (error: any) {
    console.error('Enhanced location assignment error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to assign location' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // Handle backward compatibility - check if it's the old format with items array
    if (body.items && Array.isArray(body.items)) {
      // Old format: { items: [...] }
      const { items } = body;

      if (!items || !Array.isArray(items)) {
        return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
      }

      // Process each item individually to handle errors properly
      for (const item of items) {
        // Always update the item fields (except location)
        await prisma.inwardItem.update({
          where: { id: item.id },
          data: {
            marking: item.marking,
            quantity: item.quantity,
            weightPerUnit: item.weightPerUnit,
            totalWeight: item.totalWeight,
            note: item.note,
          },
        });

        // Handle location assignment
        if (
          item.inwardLocation &&
          item.inwardLocation.floor &&
          item.inwardLocation.chamber &&
          item.inwardLocation.row &&
          item.inwardLocation.column
        ) {
          try {
            // Check if location already exists for this item
            const existingLocation = await prisma.inwardLocation.findUnique({
              where: { inwardItemId: item.id },
            });

            if (existingLocation) {
              // Check if the new location is already occupied by another item
              const isLocationOccupied = await prisma.inwardLocation.findFirst({
                where: {
                  floor: item.inwardLocation.floor,
                  chamber: item.inwardLocation.chamber,
                  row: item.inwardLocation.row,
                  column: item.inwardLocation.column,
                  NOT: { inwardItemId: item.id }, // Exclude current item
                },
              });

              if (isLocationOccupied) {
                // Location is already assigned to another item
                const errorMessage = `Location ${item.inwardLocation.floor}/${item.inwardLocation.chamber}/${item.inwardLocation.row}${item.inwardLocation.column} is already occupied. Please choose a different location.`;
                return NextResponse.json({ message: errorMessage }, { status: 409 });
              }

              // Update existing location
              await prisma.inwardLocation.update({
                where: { id: existingLocation.id },
                data: {
                  floor: item.inwardLocation.floor,
                  chamber: item.inwardLocation.chamber,
                  row: item.inwardLocation.row,
                  column: item.inwardLocation.column,
                },
              });
            } else {
              // Check if the location is already occupied
              const isLocationOccupied = await prisma.inwardLocation.findFirst({
                where: {
                  floor: item.inwardLocation.floor,
                  chamber: item.inwardLocation.chamber,
                  row: item.inwardLocation.row,
                  column: item.inwardLocation.column,
                  NOT: { inwardItemId: item.id }, // Exclude current item
                },
              });

              if (isLocationOccupied) {
                // Location is already assigned to another item
                const errorMessage = `Location ${item.inwardLocation.floor}/${item.inwardLocation.chamber}/${item.inwardLocation.row}${item.inwardLocation.column} is already occupied. Please choose a different location.`;
                return NextResponse.json({ message: errorMessage }, { status: 409 });
              }

              // Create new location
              await prisma.inwardLocation.create({
                data: {
                  floor: item.inwardLocation.floor,
                  chamber: item.inwardLocation.chamber,
                  row: item.inwardLocation.row,
                  column: item.inwardLocation.column,
                  inwardItemId: item.id,
                  inwardInventoryRecordId: item.id, // Assuming 1:1 relationship for now
                },
              });
            }
          } catch (locationError) {
            console.error('Location assignment error for item:', item.id, locationError);
            // Continue with other items even if one fails
          }
        } else {
          // Remove location if not present
          try {
            await prisma.inwardLocation.deleteMany({
              where: { inwardItemId: item.id },
            });
          } catch (deleteError) {
            console.error('Location deletion error for item:', item.id, deleteError);
          }
        }
      }

      return NextResponse.json({ message: 'Items updated successfully' }, { status: 200 });
    }

    // Enhanced format: { invoiceNumber, location }
    const { invoiceNumber, location } = body;

    if (!location) {
      return NextResponse.json({ error: 'Location data is required' }, { status: 400 });
    }

    const { warehouseId, floor, chamber, row, column } = location;

    // Validate required fields
    if (!invoiceNumber || !warehouseId || !floor || !chamber || !row || !column) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Check if the location is already occupied
    const existingLocation = await prisma.inwardLocation.findFirst({
      where: {
        floor,
        chamber,
        row,
        column,
      },
    });

    if (existingLocation) {
      return NextResponse.json(
        {
          error: `Location ${floor}/${chamber}/${row}${column} is already occupied. Please choose a different location.`,
          status: 409,
        },
        { status: 409 }
      );
    }

    // Find the inward entry by invoice number
    const inwardEntry = await prisma.inwardEntry.findUnique({
      where: { invoiceNumber },
      include: {
        items: {
          include: {
            inwardLocation: true,
          },
        },
      },
    });

    if (!inwardEntry) {
      return NextResponse.json(
        { error: 'Inward entry not found for this invoice number' },
        { status: 404 }
      );
    }

    // Update the inward entry with warehouse information
    await prisma.inwardEntry.update({
      where: { invoiceNumber },
      data: {
        warehouseId,
      },
    });

    // For each item in the inward entry, create or update location
    const locationUpdates = inwardEntry.items.map(async (item: any) => {
      // Check if item already has a location
      const existingItemLocation = await prisma.inwardLocation.findUnique({
        where: { inwardItemId: item.id },
      });

      if (existingItemLocation) {
        // Update existing location
        return prisma.inwardLocation.update({
          where: { id: existingItemLocation.id },
          data: {
            floor,
            chamber,
            row,
            column,
          },
        });
      } else {
        // Create new location
        return prisma.inwardLocation.create({
          data: {
            floor,
            chamber,
            row,
            column,
            inwardItemId: item.id,
            inwardInventoryRecordId: item.id, // Assuming 1:1 relationship for now
          },
        });
      }
    });

    await Promise.all(locationUpdates);

    // Get warehouse name for response
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseId },
      select: { name: true },
    });

    return NextResponse.json({
      success: true,
      message: `Location ${floor}/${chamber}/${row}${column} updated successfully for invoice ${invoiceNumber}`,
      data: {
        warehouseId,
        warehouseName: warehouse?.name || 'Unknown',
        floor,
        chamber,
        row,
        column,
      },
    });
  } catch (error: any) {
    console.error('Enhanced location update error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update location' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const invoiceNumber = searchParams.get('invoiceNumber');
    const warehouseId = searchParams.get('warehouseId');
    const floor = searchParams.get('floor');

    // Handle backward compatibility - if invoiceNumber is provided, use the old format
    if (invoiceNumber) {
      // Find the InwardEntry by invoice number with customer details and items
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
        return NextResponse.json({ message: 'invalidInvoiceNumber' }, { status: 404 });
      }

      // Return both customer details and items
      const response = {
        customerName: entry.customerName,
        mobile: entry.mobile,
        date: entry.inwardDate,
        inwardDate: entry.inwardDate, // Also include as inwardDate for compatibility
        items:
          entry.items?.map((item: any) => ({
            id: item.id,
            type: item.type,
            marking: item.marking,
            quantity: item.quantity,
            weightPerUnit: item.weightPerUnit,
            totalWeight: item.totalWeight,
            note: item.note,
            inwardEntryId: item.inwardEntryId,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
            location: item.inwardLocation
              ? {
                  floor: item.inwardLocation.floor,
                  chamber: item.inwardLocation.chamber,
                  row: item.inwardLocation.row,
                  column: item.inwardLocation.column,
                }
              : null,
          })) || [],
      };

      return NextResponse.json(response, { status: 200 });
    }

    // Enhanced format - require warehouseId and floor
    if (!warehouseId || !floor) {
      return NextResponse.json({ error: 'Warehouse ID and floor are required' }, { status: 400 });
    }

    // Get warehouse with chambers data
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseId },
      include: {
        inwardEntries: {
          include: {
            items: {
              include: {
                inwardLocation: true,
              },
            },
          },
        },
      },
    });

    if (!warehouse) {
      return NextResponse.json({ error: 'Warehouse not found' }, { status: 404 });
    }

    if (!warehouse.chambers || !Array.isArray(warehouse.chambers)) {
      return NextResponse.json(
        { error: 'No chambers data found for this warehouse' },
        { status: 404 }
      );
    }

    const chambers = warehouse.chambers as any[];
    const floorChambers = chambers.filter((chamber) => String(chamber.floor) === floor);

    if (floorChambers.length === 0) {
      return NextResponse.json({ error: 'No chambers found for this floor' }, { status: 404 });
    }

    // Process each chamber to get capacity and occupancy data
    const chamberData = floorChambers.map((chamber) => {
      const xFrom = Number(chamber.xDimension?.from) || 0;
      const xTo = Number(chamber.xDimension?.to) || 0;
      const yFrom = Number(chamber.yDimension?.from) || 0;
      const yTo = Number(chamber.yDimension?.to) || 0;
      const chamberName = chamber.name || 'Unknown';

      // Calculate chamber capacity based on dimensions
      const calculatedCapacity = (xTo - xFrom + 1) * (yTo - yFrom + 1);

      // Get occupied locations for this chamber
      const occupiedLocations = warehouse.inwardEntries.flatMap((entry: any) =>
        entry.items
          .filter(
            (item: any) =>
              item.inwardLocation &&
              item.inwardLocation.floor === floor &&
              item.inwardLocation.chamber === chamberName
          )
          .map((item: any) => ({
            row: item.inwardLocation!.row,
            column: item.inwardLocation!.column,
          }))
      );

      const occupiedSet = new Set(occupiedLocations.map((loc: any) => `${loc.row}${loc.column}`));
      const filledLocations = occupiedLocations.length;
      const filledPercentage =
        calculatedCapacity > 0 ? (filledLocations / calculatedCapacity) * 100 : 0;

      // Generate all possible locations for this chamber
      const availableLocations = [];
      for (let x = xFrom; x <= xTo; x++) {
        for (let y = yFrom; y <= yTo; y++) {
          const row = String.fromCharCode(65 + (x - xFrom)); // Convert to A, B, C, etc.
          const column = String(y - yFrom + 1);
          const locationKey = `${row}${column}`;

          availableLocations.push({
            row,
            column,
            isOccupied: occupiedSet.has(locationKey),
          });
        }
      }

      return {
        name: chamberName,
        xDimension: { from: xFrom, to: xTo },
        yDimension: { from: yFrom, to: yTo },
        calculatedCapacity,
        availableLocations,
        filledLocations,
        filledPercentage,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        chambers: chamberData,
        floor,
        warehouseId,
        warehouseName: warehouse.name,
      },
    });
  } catch (error: any) {
    console.error('Get chamber locations error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get chamber locations' },
      { status: 500 }
    );
  }
}
