import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Define the SampleOutwardItem type
interface SampleOutwardItem {
  invoiceId: string;
  marking: string;
  quantity: number | string;
  sampleWeight: number | string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  if (type === 'invoices') {
    // Fetch all InwardEntry as available invoices
    const entries = await prisma.inwardEntry.findMany({
      select: {
        invoiceNumber: true,
        customerName: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: entries });
  }

  if (type === 'items') {
    const invoiceNumber = searchParams.get('invoiceNumber');
    if (!invoiceNumber) {
      return NextResponse.json({ success: false, error: 'Missing invoiceNumber' }, { status: 400 });
    }
    // Fetch items for the given invoice
    const entry = await prisma.inwardEntry.findUnique({
      where: { invoiceNumber },
      include: { items: true },
    });
    if (!entry) {
      return NextResponse.json({ success: false, data: [] });
    }
    // Map to expected structure
    const items = entry.items.map(item => ({
      marking: item.marking,
      quantity: item.quantity,
      sampleWeight: item.weightPerUnit,
    }));
    return NextResponse.json({ success: true, data: items });
  }

  if (type === 'receipts') {
    const receipts = await prisma.sampleOutwardReceipt.findMany({
      select: {
        receiptNo: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: receipts });
  }

  if (type === 'stock-validation') {
    const invoiceNumber = searchParams.get('invoiceNumber');
    const marking = searchParams.get('marking');
    
    if (!invoiceNumber || !marking) {
      return NextResponse.json({ success: false, error: 'Missing invoiceNumber or marking' }, { status: 400 });
    }

    try {
      // Get the inward entry and its items
      const inwardEntry = await prisma.inwardEntry.findUnique({
        where: { invoiceNumber },
        include: { items: true },
      });

      if (!inwardEntry) {
        return NextResponse.json({ success: false, error: 'Invoice not found' }, { status: 404 });
      }

      // Find the specific item with the marking
      const item = inwardEntry.items.find(item => item.marking === marking);
      if (!item) {
        return NextResponse.json({ success: false, error: 'Marking not found' }, { status: 404 });
      }

  // Calculate available stock
  const availableBoxes = item.quantity; // boxes available in inventory
  const availableSampleWeight = item.weightPerUnit; // sample weight per box (max)
  const sampleTaken = item.sample || 0; // current sample boxes taken out

      return NextResponse.json({
        success: true,
        data: {
          availableBoxes,
          availableSampleWeight, // max sample weight per box
          totalBoxes: item.quantity,
          sampleTaken,
        }
      });
    } catch (error) {
      return NextResponse.json({ success: false, error: 'Failed to validate stock' }, { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { receiptNo, traderName, address, destination, vehicleNo, poc, mobileNumber, items } = body;

    // Validate required fields
    if (!receiptNo || !traderName || !address || !destination || !vehicleNo || !items || items.length === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing required fields' 
      }, { status: 400 });
    }

    // Validate mobile number if provided
    if (mobileNumber && !/^\d{10}$/.test(mobileNumber)) {
      return NextResponse.json({ 
        success: false, 
        error: 'Mobile number must be exactly 10 digits' 
      }, { status: 400 });
    }

  // Pre-validate stock availability before starting transaction
  const stockValidationPromises = items.map(async (item: SampleOutwardItem) => {
      const inwardEntry = await prisma.inwardEntry.findUnique({
        where: { invoiceNumber: item.invoiceId },
        include: { 
          items: {
            where: { marking: item.marking }
          }
        },
      });

      if (!inwardEntry || inwardEntry.items.length === 0) {
        throw new Error(`Invoice ${item.invoiceId} or marking ${item.marking} not found`);
      }

      const inwardItem = inwardEntry.items[0];
      const requestedQuantity = parseInt(item.quantity.toString());
      const requestedSampleWeight = parseFloat(item.sampleWeight.toString());
      
      if (requestedQuantity > inwardItem.quantity) {
        throw new Error(`Insufficient stock for ${item.marking} in invoice ${item.invoiceId}. Available: ${inwardItem.quantity}, Requested: ${requestedQuantity}`);
      }

      // Validate requested sample weight per box does not exceed inward weight per unit
      if (requestedSampleWeight > inwardItem.weightPerUnit) {
        throw new Error(`Invalid sample weight for ${item.marking} in invoice ${item.invoiceId}. Max allowed per box: ${inwardItem.weightPerUnit}, Requested: ${requestedSampleWeight}`);
      }

      return {
        inwardItemId: inwardItem.id,
        currentQuantity: inwardItem.quantity,
        currentSample: inwardItem.sample || 0,
        requestedQuantity,
        requestedSampleWeight,
        maxSampleWeight: inwardItem.weightPerUnit,
      };
    });

    const stockValidations = await Promise.all(stockValidationPromises);

    // Optimized transaction with reduced operations
    const result = await prisma.$transaction(async (tx) => {
      // Create the outward receipt with items in one operation
      const outwardReceipt = await tx.sampleOutwardReceipt.create({
        data: {
          receiptNo,
          traderName,
          address,
          destination,
          vehicleNo,
          poc: poc || null,
          mobileNumber: mobileNumber || null,
          items: {
            create: items.map((item: SampleOutwardItem, index: number) => ({
              srNo: index + 1,
              invoiceId: item.invoiceId,
              marking: item.marking,
              quantity: parseInt(item.quantity.toString()),
                sampleWeight: parseFloat(item.sampleWeight.toString()),
                totalSampleWeight: parseInt(item.quantity.toString()) * parseFloat(item.sampleWeight.toString()),
            }))
          }
        }
      });

      // Batch update all inward items using updateMany where possible
      // Group updates by the same quantity change to optimize
      const updatePromises = stockValidations.map(validation => {
        const newQuantity = validation.currentQuantity - validation.requestedQuantity;
        const newSample = validation.currentSample + validation.requestedQuantity;
        
        return tx.inwardItem.update({
          where: { id: validation.inwardItemId },
          data: {
            quantity: newQuantity,
            sample: newSample,
          },
        });
      });

      await Promise.all(updatePromises);

      return outwardReceipt;
    }, {
      maxWait: 10000, // Increase max wait time to 10 seconds
      timeout: 15000, // Increase timeout to 15 seconds
    });

    return NextResponse.json({ 
      success: true, 
      data: result,
      message: 'Sample Outward Receipt saved successfully' 
    });

  } catch (error: any) {
    // Provide more specific error messages
    let errorMessage = 'Failed to save Sample Outward Receipt';
    if (error.message.includes('Transaction')) {
      errorMessage = 'Database operation timed out. Please try again with fewer items or contact support.';
    } else if (error.message.includes('Insufficient stock')) {
      errorMessage = error.message;
    } else if (error.message.includes('not found')) {
      errorMessage = error.message;
    }

    return NextResponse.json({ 
      success: false, 
      error: errorMessage
    }, { status: 500 });
  }
}