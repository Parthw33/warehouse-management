import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface SampleInwardItem {
  invoiceId: string;
  marking: string;
  boxesOut: string;
  boxesIn: string;
  sampleQtyOut: string;
  sampleQtyIn: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  if (type === 'outward-receipt') {
    const outwardReceiptNo = searchParams.get('receiptNo');
    if (!outwardReceiptNo) {
      return NextResponse.json({ success: false, error: 'Missing outwardReceiptNo' }, { status: 400 });
    }

    try {
      const outwardReceipt = await prisma.sampleOutwardReceipt.findFirst({
        where: { receiptNo: outwardReceiptNo },
        include: { items: true },
      });

      if (!outwardReceipt) {
        return NextResponse.json({ 
          success: false, 
          error: 'Sample Outward Receipt not found' 
        }, { status: 404 });
      }

      return NextResponse.json({ 
        success: true, 
        data: outwardReceipt 
      });
    } catch (error) {
      return NextResponse.json({ 
        success: false, 
        error: 'Failed to fetch outward receipt' 
      }, { status: 500 });
    }
  }

  if (type === 'receipts') {
    try {
      const receipts = await prisma.sampleInwardReceipt.findMany({
        select: {
          receiptNo: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json({ success: true, data: receipts });
    } catch (error) {
      return NextResponse.json({ 
        success: false, 
        error: 'Failed to fetch receipts' 
      }, { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      receiptNo, 
      traderName, 
      address, 
      from, 
      vehicleNo, 
      outwardReceiptNo, 
      poc,
      mobileNumber,
      note,
      items 
    } = body;

    // Validate required fields
    if (!receiptNo || !traderName || !address || !from || !vehicleNo || !outwardReceiptNo || !items || items.length === 0) {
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

    // Validate and parse numeric fields in items
  const validatedItems = items.map((item: SampleInwardItem, index: number) => {
      const boxesOut = parseInt(item.boxesOut);
      const boxesIn = parseInt(item.boxesIn);
      const sampleQtyOut = parseFloat(item.sampleQtyOut);
      const sampleQtyIn = parseFloat(item.sampleQtyIn);

      if (isNaN(boxesOut) || isNaN(boxesIn) || isNaN(sampleQtyOut) || isNaN(sampleQtyIn)) {
        throw new Error(`Invalid numeric values in item ${index + 1}`);
      }

      // Business rules: IN must be <= OUT for both boxes and sample quantity per box
      if (boxesIn > boxesOut) {
        throw new Error(`Boxes In cannot exceed Boxes Out in item ${index + 1}`);
      }
      if (sampleQtyIn > sampleQtyOut) {
        throw new Error(`Sample Qty In cannot exceed Sample Qty Out in item ${index + 1}`);
      }

      return {
        srNo: index + 1,
        invoiceId: item.invoiceId,
        marking: item.marking,
        boxesOut,
        boxesIn,
        sampleQtyOut,
        sampleQtyIn,
      };
    });

    // Pre-validate against inventory: ensure returning boxesIn does not exceed sample taken
    const inventoryValidations = await Promise.all(items.map(async (rawItem: SampleInwardItem, index: number) => {
      const invoiceId = rawItem.invoiceId;
      const marking = rawItem.marking;
      const boxesIn = parseInt(rawItem.boxesIn);
      const sampleQtyIn = parseFloat(rawItem.sampleQtyIn);

      const inwardEntry = await prisma.inwardEntry.findUnique({
        where: { invoiceNumber: invoiceId },
        include: {
          items: {
            where: { marking }
          }
        }
      });

      if (!inwardEntry || inwardEntry.items.length === 0) {
        throw new Error(`Invoice ${invoiceId} or marking ${marking} not found (item ${index + 1})`);
      }

      const inwardItem = inwardEntry.items[0];
      const sampleTaken = inwardItem.sample || 0;
      const maxPerBox = inwardItem.weightPerUnit;

      if (boxesIn > sampleTaken) {
        throw new Error(`Boxes In exceeds sample taken for ${marking} in invoice ${invoiceId}. Sample taken: ${sampleTaken}, Returning: ${boxesIn}`);
      }
      if (sampleQtyIn > maxPerBox) {
        throw new Error(`Sample Qty In per box exceeds max allowed for ${marking} in invoice ${invoiceId}. Max: ${maxPerBox}, Entered: ${sampleQtyIn}`);
      }

      return true;
    }));

    // Create the Sample Inward Receipt and update inventory
    const result = await prisma.$transaction(async (tx) => {
      // Create the inward receipt
      const inwardReceipt = await tx.sampleInwardReceipt.create({
        data: {
          receiptNo,
          traderName,
          address,
          from,
          vehicleNo,
          outwardReceiptNo,
          poc: poc || null,
          mobileNumber: mobileNumber || null,
          note: note || null,
          items: {
            create: validatedItems.map((it: any) => ({
              ...it,
              totalSampleWeightOut: it.boxesOut * it.sampleQtyOut,
              totalSampleWeightIn: it.boxesIn * it.sampleQtyIn,
            }))
          }
        },
        include: {
          items: true
        }
      });

      // Update inventory for each returned item
      const updatePromises = validatedItems.map(async (item: any) => {
        const returnedQuantity = item.boxesIn;
        
        if (returnedQuantity > 0) {
          try {
            // Find the corresponding inward entry and item
            const inwardEntry = await tx.inwardEntry.findUnique({
              where: { invoiceNumber: item.invoiceId },
              include: { items: true },
            });

            if (inwardEntry) {
              const inwardItem = inwardEntry.items.find(i => i.marking === item.marking);
              if (inwardItem) {
                // Add returned quantity back to main quantity
                const newMainQuantity = inwardItem.quantity + returnedQuantity;
                
                // Subtract from sample field (samples being returned reduce the sample count)
                const currentSample = inwardItem.sample || 0;
                const newSampleQuantity = Math.max(0, currentSample - returnedQuantity);
                
                return tx.inwardItem.update({
                  where: { id: inwardItem.id },
                  data: {
                    quantity: newMainQuantity,
                    sample: newSampleQuantity,
                  },
                });
              } else {
                return null;
              }
            } else {
              return null;
            }
          } catch (inventoryError) {
            throw inventoryError; // Re-throw to fail the transaction
          }
        }
        return null;
      });

      // Execute all updates
      const updateResults = await Promise.all(updatePromises);
      
      // Log successful updates
      updateResults.forEach((result, index) => {
        if (result) {
          const item = validatedItems[index];
        }
      });

      return inwardReceipt;
    }, {
      maxWait: 10000, // Increase max wait time to 10 seconds
      timeout: 15000, // Increase timeout to 15 seconds
    });

    return NextResponse.json({ 
      success: true, 
      data: result,
      message: 'Sample Inward Receipt saved successfully' 
    });

  } catch (error: any) {
    // Provide more specific error messages
    let errorMessage = 'Failed to save Sample Inward Receipt';
    if (error.message.includes('Transaction')) {
      errorMessage = 'Database operation timed out. Please try again with fewer items or contact support.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Check for common Prisma errors
    if (error.code === 'P2002') {
      errorMessage = 'Receipt number already exists. Please try again.';
    } else if (error.code === 'P2003') {
      errorMessage = 'Referenced record not found. Please check the outward receipt number.';
    } else if (error.code === 'P2025') {
      errorMessage = 'Record not found for update operation.';
    }
    
    return NextResponse.json({ 
      success: false, 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    }, { status: 500 });
  }
}