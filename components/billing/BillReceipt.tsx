'use client';

import { useEffect, useState, useCallback } from 'react';
import { getBillByBillNumber } from '@/app/actions/billingActions';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Printer, Download } from 'lucide-react';
import { format } from 'date-fns';

interface Bill {
  id: string;
  billNumber: string;
  billDate: Date;
  transactionRef: string;
  customerName: string;
  customerAddress?: string;
  customerGST?: string;
  customerMobile?: string;
  warehouseName: string;
  warehouseAddress?: string;
  warehouseGST?: string;
  warehouseRegNo?: string;
  inwardDate: Date;
  outwardDate: Date;
  storageDays: number;
  rentAmount: number;
  laborInward: number;
  laborOutward: number;
  insurance: number;
  stationery: number;
  other: number;
  notes?: string;
  taxableAmount: number;
  cgstPercent: number;
  cgstAmount: number;
  sgstPercent: number;
  sgstAmount: number;
  igstPercent: number;
  igstAmount: number;
  gstType?: string;
  totalAmount: number;
  paymentStatus: string;
  paidAmount: number;
  balanceAmount: number;
}

interface BillReceiptProps {
  billNumber: string;
  onClose?: () => void;
}

export default function BillReceipt({ billNumber, onClose }: BillReceiptProps) {
  const [bill, setBill] = useState<Bill | null>(null);
  const [loading, setLoading] = useState(true);

  const loadBill = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getBillByBillNumber(billNumber);
      if (result.success && result.bill) {
        setBill(result.bill as Bill);
      }
    } catch (error) {
      console.error('Error loading bill:', error);
    } finally {
      setLoading(false);
    }
  }, [billNumber]);

  useEffect(() => {
    loadBill();
  }, [loadBill]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-4">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-center text-muted-foreground">Bill not found</p>
        {onClose && (
          <Button onClick={onClose} className="mt-4">
            Go Back
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <style jsx global>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-container {
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }
        }
      `}</style>

      {/* Action Buttons */}
      <div className="max-w-4xl mx-auto mb-4 flex justify-end gap-2 no-print px-4">
        {onClose && (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        )}
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
      </div>

      {/* Bill Receipt */}
      <div className="max-w-4xl mx-auto bg-white shadow-lg print-container">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="text-center border-b-2 border-black pb-4">
            <h1 className="text-2xl sm:text-3xl font-bold uppercase">
              {bill.warehouseName}
            </h1>
            {bill.warehouseAddress && (
              <p className="text-sm text-gray-600 mt-1">{bill.warehouseAddress}</p>
            )}
            <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 mt-2 text-xs">
              {bill.warehouseGST && (
                <p>
                  <span className="font-semibold">GSTIN NO:</span> {bill.warehouseGST}
                </p>
              )}
              {bill.warehouseRegNo && (
                <p>
                  <span className="font-semibold">REG NO:</span> {bill.warehouseRegNo}
                </p>
              )}
            </div>
          </div>

          {/* Bill Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p>
                <span className="font-semibold">Bill No:</span> {bill.billNumber}
              </p>
              <p>
                <span className="font-semibold">Date:</span>{' '}
                {format(new Date(bill.billDate), 'dd/MM/yyyy')}
              </p>
              <p>
                <span className="font-semibold">Ref No:</span> {bill.transactionRef}
              </p>
            </div>
            <div className="text-right">
              <p>
                <span className="font-semibold">Party Name:</span> {bill.customerName}
              </p>
              {bill.customerAddress && (
                <p className="text-xs text-gray-600">Address: {bill.customerAddress}</p>
              )}
              {bill.customerGST && (
                <p className="text-xs">
                  <span className="font-semibold">GST:</span> {bill.customerGST}
                </p>
              )}
            </div>
          </div>

          {/* Charges Table */}
          <div className="border-2 border-black">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-black bg-gray-100">
                  <th className="text-left p-2 border-r border-black">PARTICULARS</th>
                  <th className="text-right p-2 border-r border-black w-24">RENT</th>
                  <th className="text-right p-2 border-r border-black w-24">INSURANCE</th>
                  <th className="text-right p-2 border-r border-black w-24">
                    STATIONERY
                  </th>
                  <th className="text-right p-2 w-24">OTHER</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-black">
                  <td className="p-2 border-r border-black">
                    <div>
                      <p className="font-semibold">Storage Charges</p>
                      <p className="text-xs text-gray-600">
                        ({format(new Date(bill.inwardDate), 'dd/MM/yyyy')} to{' '}
                        {format(new Date(bill.outwardDate), 'dd/MM/yyyy')} - {bill.storageDays}{' '}
                        days)
                      </p>
                    </div>
                  </td>
                  <td className="text-right p-2 border-r border-black">
                    {bill.rentAmount.toFixed(2)}
                  </td>
                  <td className="text-right p-2 border-r border-black">
                    {bill.insurance.toFixed(2)}
                  </td>
                  <td className="text-right p-2 border-r border-black">
                    {bill.stationery.toFixed(2)}
                  </td>
                  <td className="text-right p-2">{bill.other.toFixed(2)}</td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-2 border-r border-black">
                    <p className="font-semibold">Labor Charges (Inward)</p>
                  </td>
                  <td colSpan={4} className="text-right p-2">
                    {bill.laborInward.toFixed(2)}
                  </td>
                </tr>
                <tr className="border-b border-black">
                  <td className="p-2 border-r border-black">
                    <p className="font-semibold">Labor Charges (Outward)</p>
                  </td>
                  <td colSpan={4} className="text-right p-2">
                    {bill.laborOutward.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* GST Calculation */}
          <div className="border-2 border-black">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-black bg-gray-50">
                  <td className="p-2 font-semibold">TAXABLE AMT:</td>
                  <td className="text-right p-2 font-bold">₹{bill.taxableAmount.toFixed(2)}</td>
                </tr>
                {bill.gstType === 'intrastate' ? (
                  <>
                    <tr className="border-b border-black">
                      <td className="p-2">ADD CGST ({bill.cgstPercent}%):</td>
                      <td className="text-right p-2">₹{bill.cgstAmount.toFixed(2)}</td>
                    </tr>
                    <tr className="border-b border-black">
                      <td className="p-2">ADD SGST ({bill.sgstPercent}%):</td>
                      <td className="text-right p-2">₹{bill.sgstAmount.toFixed(2)}</td>
                    </tr>
                  </>
                ) : (
                  <tr className="border-b border-black">
                    <td className="p-2">ADD IGST ({bill.igstPercent}%):</td>
                    <td className="text-right p-2">₹{bill.igstAmount.toFixed(2)}</td>
                  </tr>
                )}
                <tr className="bg-gray-100">
                  <td className="p-2 font-bold text-lg">TOTAL AMOUNT:</td>
                  <td className="text-right p-2 font-bold text-lg text-green-700">
                    ₹{bill.totalAmount.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment Status */}
          <div className="border-2 border-black">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-black">
                  <td className="p-2 font-semibold">Paid Amount:</td>
                  <td className="text-right p-2 text-green-600 font-bold">
                    ₹{bill.paidAmount.toFixed(2)}
                  </td>
                </tr>
                <tr className="bg-yellow-50">
                  <td className="p-2 font-bold">Balance Amount:</td>
                  <td className="text-right p-2 font-bold text-orange-600">
                    ₹{bill.balanceAmount.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Notes */}
          {bill.notes && (
            <div className="bg-gray-50 border border-gray-300 rounded p-3">
              <p className="text-xs font-semibold mb-1">Notes:</p>
              <p className="text-sm text-gray-700">{bill.notes}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-between items-end pt-8 border-t-2 border-dashed">
            <div className="text-xs text-gray-600">
              <p>Generated on: {format(new Date(), 'dd/MM/yyyy hh:mm a')}</p>
              <p className="mt-1">Status: <span className="font-semibold uppercase">{bill.paymentStatus}</span></p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-600 mb-8">For {bill.warehouseName}</p>
              <div className="border-t border-black pt-2">
                <p className="text-xs font-semibold">Authorized Signatory</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


