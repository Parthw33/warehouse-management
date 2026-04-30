import { NextResponse } from 'next/server';

// TODO: Replace with DB fetch
const sampleInvoices = [
  { invoiceNumber: 'SAMPLE-INV-001', customerName: 'Test Customer 1' },
  { invoiceNumber: 'SAMPLE-INV-002', customerName: 'Test Customer 2' },
];

const sampleItems = {
  'SAMPLE-INV-001': [
    { marking: 'A1', quantity: 10, sampleWeight: 2.5 },
    { marking: 'B2', quantity: 5, sampleWeight: 1.2 },
  ],
  'SAMPLE-INV-002': [
    { marking: 'C3', quantity: 8, sampleWeight: 3.0 },
  ],
};

export async function GET(request :any) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  if (type === 'invoices') {
    return NextResponse.json({ success: true, data: sampleInvoices });
  }
  if (type === 'items') {
    const invoiceNumber = searchParams.get('invoiceNumber');
    const items = invoiceNumber ? ((sampleItems as Record<string, any>)[invoiceNumber] || []) : [];
    return NextResponse.json({ success: true, data: items });
  }
  return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
} 