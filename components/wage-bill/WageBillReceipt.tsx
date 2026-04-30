'use client';

import React, { useRef, forwardRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';

interface WageBillReceiptProps {
  billNumber: string;
  requestedByName: string;
  periodFrom: Date;
  periodTo: Date;
  requestDate: Date;
  approvedByName: string;
  approvalDate: Date;
  warehouseName?: string;
  warehouseLocation?: string;
  warehouseGstin?: string;
  warehouseContact?: string;
  items: {
    laborName: string;
    laborMobile: string;
    totalBoxes: number;
    perBoxRate: number;
    calculatedWage: number;
  }[];
  totalLabors: number;
  totalBoxes: number;
  totalWages: number;
  notes?: string;
}

const WageBillReceiptContent = forwardRef<HTMLDivElement, WageBillReceiptProps>(
  (
    {
      billNumber,
      requestedByName,
      periodFrom,
      periodTo,
      requestDate,
      approvedByName,
      approvalDate,
      warehouseName = 'Warehouse Management System',
      warehouseLocation,
      warehouseGstin,
      warehouseContact,
      items,
      totalLabors,
      totalBoxes,
      totalWages,
      notes,
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className="print-content p-8 bg-white"
        style={{ fontFamily: 'Arial, sans-serif' }}
      >
        {/* Header */}
        <div className="border-b-4 border-gray-800 pb-4 mb-6">
          <div className="text-center mb-2">
            <h1 className="text-3xl font-bold text-gray-900">{warehouseName}</h1>
            {warehouseLocation && <p className="text-sm text-gray-600 mt-1">{warehouseLocation}</p>}
            <div className="flex justify-center gap-4 text-xs text-gray-600 mt-1">
              {warehouseGstin && <span>GSTIN: {warehouseGstin}</span>}
              {warehouseContact && <span>Contact: {warehouseContact}</span>}
            </div>
          </div>
          <div className="text-center mt-4">
            <h2 className="text-2xl font-bold text-gray-800">LABOR WAGE BILL</h2>
            <p className="text-sm text-gray-600 mt-1">Official Payment Receipt</p>
          </div>
        </div>

        {/* Bill Details */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <div>
              <span className="text-sm font-semibold text-gray-600">Bill Number:</span>
              <p className="text-lg font-bold text-gray-900">{billNumber}</p>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-600">Work Period:</span>
              <p className="font-medium text-gray-900">
                {format(new Date(periodFrom), 'dd MMM yyyy')} to{' '}
                {format(new Date(periodTo), 'dd MMM yyyy')}
              </p>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-600">Requested By:</span>
              <p className="font-medium text-gray-900">{requestedByName}</p>
            </div>
          </div>
          <div className="space-y-2 text-right">
            <div>
              <span className="text-sm font-semibold text-gray-600">Request Date:</span>
              <p className="font-medium text-gray-900">
                {format(new Date(requestDate), 'dd MMM yyyy')}
              </p>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-600">Approved By:</span>
              <p className="font-medium text-gray-900">{approvedByName}</p>
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-600">Approval Date:</span>
              <p className="font-medium text-gray-900">
                {format(new Date(approvalDate), 'dd MMM yyyy')}
              </p>
            </div>
          </div>
        </div>

        {/* Labor Details Table */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3">Labor Wage Breakdown</h3>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-800 text-white">
                <th className="border border-gray-800 p-3 text-left">S.No.</th>
                <th className="border border-gray-800 p-3 text-left">Labor Name</th>
                <th className="border border-gray-800 p-3 text-left">Mobile</th>
                <th className="border border-gray-800 p-3 text-center">Total Boxes</th>
                <th className="border border-gray-800 p-3 text-right">Rate/Box</th>
                <th className="border border-gray-800 p-3 text-right">Total Wage</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr
                  key={`${item.laborName}-${item.laborMobile}-${index}`}
                  className="hover:bg-gray-50"
                >
                  <td className="border border-gray-800 p-3 text-center">{index + 1}</td>
                  <td className="border border-gray-800 p-3 font-medium">{item.laborName}</td>
                  <td className="border border-gray-800 p-3">{item.laborMobile}</td>
                  <td className="border border-gray-800 p-3 text-center font-semibold">
                    {item.totalBoxes}
                  </td>
                  <td className="border border-gray-800 p-3 text-right">
                    ₹{item.perBoxRate.toFixed(2)}
                  </td>
                  <td className="border border-gray-800 p-3 text-right font-semibold text-green-700">
                    ₹{item.calculatedWage.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="bg-gray-100 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-600 font-semibold">Total Labors</p>
              <p className="text-2xl font-bold text-gray-900">{totalLabors}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-semibold">Total Boxes Handled</p>
              <p className="text-2xl font-bold text-gray-900">{totalBoxes}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-semibold">Grand Total</p>
              <p className="text-3xl font-bold text-green-700">₹{totalWages.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Amount in Words */}
        <div className="mb-6 p-3 bg-gray-50 border border-gray-300 rounded">
          <p className="text-sm font-semibold text-gray-600">Amount in Words:</p>
          <p className="text-lg font-medium text-gray-900 capitalize">
            {convertNumberToWords(totalWages)} Rupees Only
          </p>
        </div>

        {/* Notes */}
        {notes && (
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-600 mb-1">Notes:</p>
            <p className="text-sm text-gray-700 p-3 bg-gray-50 border border-gray-300 rounded">
              {notes}
            </p>
          </div>
        )}

        {/* Terms & Signatures */}
        <div className="mt-8 pt-6 border-t-2 border-gray-300">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">Manager's Signature</p>
              <div className="border-b-2 border-gray-800 pt-12"></div>
              <p className="text-sm text-gray-600 mt-1">{requestedByName}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600 mb-2">Authorized Signatory</p>
              <div className="border-b-2 border-gray-800 pt-12"></div>
              <p className="text-sm text-gray-600 mt-1">{approvedByName}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-gray-300 text-center">
          <p className="text-xs text-gray-500">
            This is a computer-generated document and does not require a physical signature.
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Generated on {format(new Date(), 'dd MMM yyyy, hh:mm a')}
          </p>
        </div>

        <style>{`
          @media print {
            @page {
              size: A4;
              margin: 10mm;
            }
            .print-content {
              padding: 0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            body {
              margin: 0;
              padding: 0;
            }
          }
        `}</style>
      </div>
    );
  }
);

WageBillReceiptContent.displayName = 'WageBillReceiptContent';

export const WageBillReceipt: React.FC<WageBillReceiptProps> = (props) => {
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `WageBill_${props.billNumber}`,
    pageStyle: '@page { size: A4; margin: 10mm; }',
  });

  return (
    <>
      <Button onClick={handlePrint} size="lg">
        <Printer className="h-4 w-4 mr-2" />
        Print Wage Bill Receipt
      </Button>
      <div style={{ display: 'none' }}>
        <WageBillReceiptContent ref={componentRef} {...props} />
      </div>
    </>
  );
};

// Helper function to convert number to words (simplified version)
function convertNumberToWords(num: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = [
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ];

  if (num === 0) return 'Zero';

  const numStr = Math.floor(num).toString();
  const length = numStr.length;

  if (length > 7) return 'Amount too large';

  let words = '';
  let crore = 0;
  let lakh = 0;
  let thousand = 0;
  let hundred = 0;
  let remainder = 0;

  if (length > 5) {
    crore = Number.parseInt(numStr.substring(0, length - 5));
    remainder = Number.parseInt(numStr.substring(length - 5));
  } else {
    remainder = Number.parseInt(numStr);
  }

  if (crore > 0) {
    words += convertTwoDigit(crore) + ' Crore ';
  }

  if (remainder > 0) {
    if (remainder >= 100000) {
      lakh = Math.floor(remainder / 100000);
      remainder = remainder % 100000;
      words += convertTwoDigit(lakh) + ' Lakh ';
    }

    if (remainder >= 1000) {
      thousand = Math.floor(remainder / 1000);
      remainder = remainder % 1000;
      words += convertTwoDigit(thousand) + ' Thousand ';
    }

    if (remainder >= 100) {
      hundred = Math.floor(remainder / 100);
      remainder = remainder % 100;
      words += ones[hundred] + ' Hundred ';
    }

    if (remainder > 0) {
      words += convertTwoDigit(remainder);
    }
  }

  return words.trim();

  function convertTwoDigit(n: number): string {
    if (n < 10) return ones[n];
    if (n >= 10 && n < 20) return teens[n - 10];
    return tens[Math.floor(n / 10)] + (n % 10 > 0 ? ' ' + ones[n % 10] : '');
  }
}



