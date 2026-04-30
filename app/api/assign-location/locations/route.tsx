import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { itemIds } = body;

        if (!Array.isArray(itemIds) || itemIds.length === 0) {
            return NextResponse.json([], { status: 200 });
        }

        // Fetch all items with their location and farmer details
        const items = await prisma.inwardItem.findMany({
            where: { id: { in: itemIds } },
            include: {
                inwardLocation: true, // Include location details
                inwardEntry: true,    // Include inward entry to get farmer details
            },
        });

        const responseData = items.map(item => ({
            inwardItemId: item.id,
            location: item.inwardLocation
                ? {
                    floor: item.inwardLocation.floor,
                    chamber: item.inwardLocation.chamber,
                    row: item.inwardLocation.row,
                    column: item.inwardLocation.column,
                }
                : null,
            farmer: {
                name: item.inwardEntry.customerName,
                mobile: item.inwardEntry.mobile,
                date: item.inwardEntry.inwardDate,
            },
        }));

        return NextResponse.json(responseData, { status: 200 });
    } catch (error) {
        console.error('Error fetching locations:', error);
        return NextResponse.json({ message: 'Error fetching location data' }, { status: 500 });
    }
}
