import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { receiptType, receiptId } = await request.json();

    if (!receiptType || !receiptId) {
      return NextResponse.json({ error: 'Receipt type and ID are required' }, { status: 400 });
    }

    // Fetch active warehouse details
    const warehouse = await prisma.warehouse.findFirst({
      where: { isActive: true },
      select: {
        name: true,
        location: true,
        gstin: true,
        contactNumber: true,
        registrationNumber: true,
      },
    });

    if (!warehouse) {
      return NextResponse.json({ error: 'No active warehouse found' }, { status: 404 });
    }

  let receiptData;
    let items = [];
  const logoUrl = process.env.NEXT_PUBLIC_WAREHOUSE_LOGO_URL || '/favicon/android-chrome-192x192.png';

    if (receiptType === 'outward') {
      // Fetch outward receipt data
      receiptData = await prisma.sampleOutwardReceipt.findUnique({
        where: { id: receiptId },
        include: {
          items: {
            orderBy: { srNo: 'asc' }
          }
        }
      });

      if (!receiptData) {
        return NextResponse.json({ error: 'Outward receipt not found' }, { status: 404 });
      }

      items = receiptData.items.map(item => ({
        srNo: item.srNo,
        invoiceId: item.invoiceId,
        marking: item.marking,
        boxesCount: item.quantity,
        sampleQuantity: item.sampleWeight,
        totalWeight: (item as any).totalSampleWeight ?? (item.quantity * item.sampleWeight)
      }));
    } else if (receiptType === 'inward') {
      // Fetch inward receipt data
      receiptData = await prisma.sampleInwardReceipt.findUnique({
        where: { id: receiptId },
        include: {
          items: {
            orderBy: { srNo: 'asc' }
          }
        }
      });

      if (!receiptData) {
        return NextResponse.json({ error: 'Inward receipt not found' }, { status: 404 });
      }

      items = receiptData.items.map(item => ({
        srNo: item.srNo,
        invoiceId: item.invoiceId,
        marking: item.marking,
        boxesCountOut: item.boxesOut,
        boxesCountIn: item.boxesIn,
        sampleQuantityOut: item.sampleQtyOut,
        sampleQuantityIn: item.sampleQtyIn,
        totalWeightOut: (item as any).totalSampleWeightOut ?? (item.boxesOut * item.sampleQtyOut),
        totalWeightIn: (item as any).totalSampleWeightIn ?? (item.boxesIn * item.sampleQtyIn)
      }));
    } else {
      return NextResponse.json({ error: 'Invalid receipt type' }, { status: 400 });
    }

    // Calculate totals
    let totalBoxes = 0;
    let totalSampleQuantity = 0;

    if (receiptType === 'outward') {
      const oItems = items as Array<{ boxesCount: number; totalWeight: number } & any>;
      totalBoxes = oItems.reduce((sum, item) => sum + (item.boxesCount || 0), 0);
      totalSampleQuantity = oItems.reduce((sum, item) => sum + (item.totalWeight || 0), 0);
    } else {
      const iItems = items as Array<{ boxesCountIn: number; totalWeightIn: number } & any>;
      totalBoxes = iItems.reduce((sum, item) => sum + (item.boxesCountIn || 0), 0);
      totalSampleQuantity = iItems.reduce((sum, item) => sum + (item.totalWeightIn || 0), 0);
    }

    // Generate receipt HTML
  const receiptHTML = generateReceiptHTML(receiptType, receiptData, items, warehouse, totalBoxes, totalSampleQuantity, logoUrl);

    return NextResponse.json({
      success: true,
      receiptHTML,
      receiptData: {
        ...receiptData,
        warehouse,
        totals: { boxes: totalBoxes, sampleQuantity: totalSampleQuantity }
      }
    });

  } catch (error) {
    console.error('Receipt generation error:', error);
    return NextResponse.json({ error: 'Failed to generate receipt' }, { status: 500 });
  }
}

function generateReceiptHTML(
  receiptType: string, 
  receiptData: any, 
  items: any[], 
  warehouse: any, 
  totalBoxes: number, 
  totalSampleQuantity: number,
  logoUrl: string
) {
  const currentDate = new Date().toLocaleDateString('en-GB');
  
  if (receiptType === 'outward') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Sample Outward Receipt - ${receiptData.receiptNo}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            font-size: 12px;
            line-height: 1.4;
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
          .page {
            width: 794px; /* A4 width at 96dpi */
            margin: 0 auto;
            padding: 24px;
            box-sizing: border-box;
          }
          .header {
            position: relative;
            margin-bottom: 16px;
            padding-bottom: 10px;
            border-bottom: 2px solid #000;
            min-height: 48px;
          }
          .logo { position: absolute; top: 0; left: 0; height: 48px; width: 48px; object-fit: contain; }
          .company-block { text-align: center; }
          .company-name { font-size: 18px; font-weight: bold; margin: 0 0 6px 0; text-align: center; }
          .company-details { display: flex; gap: 24px; justify-content: center; }
          .company-info { font-size: 11px; }
          .receipt-title {
            text-align: center;
            font-size: 16px;
            font-weight: bold;
            margin: 20px 0;
            text-decoration: underline;
          }
          .transaction-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px 24px;
            margin: 10px 0 16px 0;
          }
          .field {
            margin-bottom: 10px;
          }
          .label {
            font-weight: bold;
            display: inline-block;
            width: 120px;
          }
          .value {
            display: inline-block;
            min-width: 200px;
            border-bottom: 1px solid #000;
            padding-bottom: 2px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            table-layout: fixed;
          }
          th, td {
            border: 1px solid #000;
            padding: 8px;
            text-align: center;
            font-size: 11px;
            word-wrap: break-word;
          }
          th {
            background-color: #f0f0f0;
            font-weight: bold;
          }
          .footer {
            margin-top: 80px; 
            display: flex;
            justify-content: space-between;
          }
          .signature-section {
            text-align: center;
          }
          .signature-line {
            border-bottom: 1px solid #000;
            width: 200px;
            margin: 20px auto 5px;
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <img class="logo" src="${logoUrl}" alt="Logo" />
            <div class="company-block">
              <div class="company-name">${warehouse.name} Pvt. Ltd</div>
              <div class="company-details">
                <div class="company-info">
                  <div><strong>Address:</strong> ${warehouse.location || '________________'}</div>
                  <div><strong>Phone:</strong> ${warehouse.contactNumber || '________________'}</div>
                </div>
                <div class="company-info">
                  <div><strong>GSTIN:</strong> ${warehouse.gstin || '________________'}</div>
                </div>
              </div>
            </div>
          </div>

        <div class="receipt-title">Sample Outward Receipt</div>

        <div class="transaction-details">
          <div class="field">
            <span class="label">Date:</span>
            <span class="value">${currentDate}</span>
          </div>
          <div class="field">
            <span class="label">Receipt No.:</span>
            <span class="value">${receiptData.receiptNo}</span>
          </div>
          <div class="field">
            <span class="label">Trader Name:</span>
            <span class="value">${receiptData.traderName}</span>
          </div>
          <div class="field">
            <span class="label">Address:</span>
            <span class="value">${receiptData.address}</span>
          </div>
          <div class="field">
            <span class="label">Destination:</span>
            <span class="value">${receiptData.destination}</span>
          </div>
          <div class="field">
            <span class="label">Vehicle No.:</span>
            <span class="value">${receiptData.vehicleNo}</span>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Invoice Id</th>
              <th>Marking</th>
              <th>Boxes Count</th>
              <th>Sample Quantity (Per Box)</th>
              <th>Total Sample Weight</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td>${item.srNo}</td>
                <td>${item.invoiceId}</td>
                <td>${item.marking}</td>
                <td>${item.boxesCount}</td>
                <td>${item.sampleQuantity}</td>
                <td>${(item.totalWeight || 0).toFixed(2)}</td>
              </tr>
            `).join('')}
            <tr>
              <td colspan="3"><strong>Total:</strong></td>
              <td><strong>${totalBoxes}</strong></td>
              <td><strong>-</strong></td>
              <td><strong>${totalSampleQuantity.toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <div class="signature-section">
            <div class="signature-line"></div>
            <div>Authorized Signature</div>
          </div>
          <div class="signature-section">
            <div class="signature-line"></div>
            <div>Company Stamp</div>
          </div>
        </div>
        </div>
      </body>
      </html>
    `;
  } else {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Sample Inward Receipt - ${receiptData.receiptNo}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            font-size: 12px;
            line-height: 1.4;
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
          .page {
            width: 794px; /* A4 width at 96dpi */
            margin: 0 auto;
            padding: 24px;
            box-sizing: border-box;
          }
          .header { position: relative; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 2px solid #000; min-height: 48px; }
          .logo { position: absolute; top: 0; left: 0; height: 48px; width: 48px; object-fit: contain; }
          .company-block { text-align: center; }
          .company-name { font-size: 18px; font-weight: bold; margin: 0 0 6px 0; text-align: center; }
          .company-details { display: flex; gap: 24px; justify-content: center; }
          .company-info { font-size: 11px; }
          .receipt-title {
            text-align: center;
            font-size: 16px;
            font-weight: bold;
            margin: 20px 0;
            text-decoration: underline;
          }
          .receipt-subtitle {
            text-align: center;
            font-size: 14px;
            margin-bottom: 20px;
          }
          .transaction-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px 24px;
            margin: 10px 0 16px 0;
          }
          .field {
            margin-bottom: 10px;
          }
          .label {
            font-weight: bold;
            display: inline-block;
            width: 120px;
          }
          .value {
            display: inline-block;
            min-width: 200px;
            border-bottom: 1px solid #000;
            padding-bottom: 2px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            table-layout: fixed;
          }
          th, td {
            border: 1px solid #000;
            padding: 8px;
            text-align: center;
            font-size: 11px;
            word-wrap: break-word;
          }
          th {
            background-color: #f0f0f0;
            font-weight: bold;
          }
          .footer {
            margin-top: 52px; /* add ~3 lines of space between table and signatures */
            display: flex;
            justify-content: space-between;
          }
          .signature-section {
            text-align: center;
          }
          .signature-line {
            border-bottom: 1px solid #000;
            width: 200px;
            margin: 20px auto 5px;
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <img class="logo" src="${logoUrl}" alt="Logo" />
            <div class="company-block">
              <div class="company-name">${warehouse.name} Pvt. Ltd</div>
              <div class="company-details">
                <div class="company-info">
                  <div><strong>Address:</strong> ${warehouse.location || '________________'}</div>
                  <div><strong>Phone:</strong> ${warehouse.contactNumber || '________________'}</div>
                </div>
                <div class="company-info">
                  <div><strong>GSTIN:</strong> ${warehouse.gstin || '________________'}</div>
                </div>
              </div>
            </div>
          </div>

        <div class="receipt-title">Sample Inward Receipt</div>
        <div class="receipt-subtitle">of Sample Outward Receipt No: ${receiptData.outwardReceiptNo}</div>

        <div class="transaction-details">
          <div class="field">
            <span class="label">Date:</span>
            <span class="value">${currentDate}</span>
          </div>
          <div class="field">
            <span class="label">Receipt No.:</span>
            <span class="value">${receiptData.receiptNo}</span>
          </div>
          <div class="field">
            <span class="label">Trader Name:</span>
            <span class="value">${receiptData.traderName}</span>
          </div>
          <div class="field">
            <span class="label">From:</span>
            <span class="value">${receiptData.from}</span>
          </div>
          <div class="field">
            <span class="label">Address:</span>
            <span class="value">${receiptData.address}</span>
          </div>
          <div class="field">
            <span class="label">Vehicle No.:</span>
            <span class="value">${receiptData.vehicleNo}</span>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Sr. No.</th>
              <th>Invoice Id</th>
              <th>Marking</th>
              <th colspan="2">Boxes Count</th>
              <th colspan="2">Sample Quantity (Per Box)</th>
              <th colspan="2">Total Sample Weight</th>
            </tr>
            <tr>
              <th></th>
              <th></th>
              <th></th>
              <th>Out</th>
              <th>IN</th>
              <th>Out</th>
              <th>IN</th>
              <th>Out</th>
              <th>IN</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td>${item.srNo}</td>
                <td>${item.invoiceId}</td>
                <td>${item.marking}</td>
                <td>${item.boxesCountOut}</td>
                <td>${item.boxesCountIn}</td>
                <td>${item.sampleQuantityOut}</td>
                <td>${item.sampleQuantityIn}</td>
                <td>${(item.totalWeightOut || 0).toFixed(2)}</td>
                <td>${(item.totalWeightIn || 0).toFixed(2)}</td>
              </tr>
            `).join('')}
            <tr>
              <td colspan="3"><strong>Total:</strong></td>
              <td><strong>${items.reduce((sum, item) => sum + (item.boxesCountOut || 0), 0)}</strong></td>
              <td><strong>${totalBoxes}</strong></td>
              <td><strong>${items.reduce((sum, item) => sum + (item.sampleQuantityOut || 0), 0)}</strong></td>
              <td><strong>${items.reduce((sum, item) => sum + (item.sampleQuantityIn || 0), 0)}</strong></td>
              <td><strong>${items.reduce((sum, item) => sum + ((item.totalWeightOut) || 0), 0).toFixed(2)}</strong></td>
              <td><strong>${items.reduce((sum, item) => sum + ((item.totalWeightIn) || 0), 0).toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <div class="signature-section">
            <div class="signature-line"></div>
            <div>Authorized Signature</div>
          </div>
          <div class="signature-section">
            <div class="signature-line"></div>
            <div>Company Stamp</div>
          </div>
        </div>
        </div>
      </body>
      </html>
    `;
  }
}
