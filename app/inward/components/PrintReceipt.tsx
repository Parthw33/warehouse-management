'use client';

import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';

interface CartItem {
  type: string;
  marking: string;
  quantity: number;
  weight: number;
  totalWeight: number;
  note: string;
}

interface PrintReceiptProps {
  invoiceNumber: string;
  customerName: string;
  customerMobile: string;
  date: string;
  warehouseName: string;
  warehouseLocation?: string;
  warehouseGstin?: string;
  warehouseContact?: string;
  cart: CartItem[];
  translations: any;
}

// Receipt Component to be printed
const ReceiptContent = React.forwardRef<HTMLDivElement, PrintReceiptProps>((props, ref) => {
  const {
    invoiceNumber,
    customerName,
    customerMobile,
    date,
    warehouseName,
    warehouseLocation,
    warehouseGstin,
    warehouseContact,
    cart,
    translations,
  } = props;

  const totalBoxes = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalWeight = cart.reduce((sum, item) => sum + item.totalWeight, 0);

  return (
    <div
      ref={ref}
      className="print-content p-8 bg-white"
      style={{ fontFamily: 'Arial, sans-serif' }}
    >
      {/* Header */}
      <div className="border-4 border-double border-gray-800 p-6 mb-6">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{warehouseName}</h1>
          {warehouseLocation && <p className="text-sm text-gray-700 mb-1">{warehouseLocation}</p>}
          <div className="flex justify-center gap-4 text-xs text-gray-600 mt-2">
            {warehouseContact && <span>Tel: {warehouseContact}</span>}
            {warehouseGstin && <span>GSTIN: {warehouseGstin}</span>}
          </div>
        </div>

        <div className="border-t-2 border-gray-400 pt-3 mt-3">
          <h2 className="text-xl font-bold text-center text-gray-800">
            {translations?.inwardReceipt || 'INWARD RECEIPT'}
          </h2>
        </div>
      </div>

      {/* Receipt Details */}
      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div>
          <p className="mb-2">
            <span className="font-semibold">{translations?.invoiceNumber || 'Receipt No'}:</span>{' '}
            <span className="font-bold text-blue-700">{invoiceNumber}</span>
          </p>
          <p className="mb-2">
            <span className="font-semibold">{translations?.date || 'Date'}:</span>{' '}
            {new Date(date).toLocaleDateString('en-IN')}
          </p>
        </div>
        <div>
          <p className="mb-2">
            <span className="font-semibold">{translations?.customerName || 'Customer Name'}:</span>{' '}
            {customerName}
          </p>
          <p className="mb-2">
            <span className="font-semibold">{translations?.mobile || 'Mobile'}:</span>{' '}
            {customerMobile}
          </p>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full border-collapse border-2 border-gray-800 mb-6">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-800 p-3 text-left font-bold text-sm">
              {translations?.srNo || 'Sr. No.'}
            </th>
            <th className="border border-gray-800 p-3 text-left font-bold text-sm">
              {translations?.type || 'Type'}
            </th>
            <th className="border border-gray-800 p-3 text-left font-bold text-sm">
              {translations?.marking || 'Marking'}
            </th>
            <th className="border border-gray-800 p-3 text-center font-bold text-sm">
              {translations?.qty || 'Quantity'}
            </th>
            <th className="border border-gray-800 p-3 text-center font-bold text-sm">
              {translations?.wtPerQty || 'Weight/Qty'}
              <br />
              (kg)
            </th>
            <th className="border border-gray-800 p-3 text-center font-bold text-sm">
              {translations?.totalWt || 'Total Weight'}
              <br />
              (kg)
            </th>
          </tr>
        </thead>
        <tbody>
          {cart.map((item, index) => (
            <tr key={`${item.marking}-${item.type}-${index}`} className="hover:bg-gray-50">
              <td className="border border-gray-800 p-3 text-center">{index + 1}</td>
              <td className="border border-gray-800 p-3">{item.type}</td>
              <td className="border border-gray-800 p-3 font-medium">
                {item.marking}/{item.quantity}
              </td>
              <td className="border border-gray-800 p-3 text-center font-semibold">
                {item.quantity}
              </td>
              <td className="border border-gray-800 p-3 text-center">{item.weight}</td>
              <td className="border border-gray-800 p-3 text-center font-semibold">
                {item.totalWeight.toFixed(2)}
              </td>
            </tr>
          ))}
          {/* Total Row */}
          <tr className="bg-gray-100 font-bold">
            <td colSpan={3} className="border border-gray-800 p-3 text-right">
              {translations?.total || 'TOTAL'}
            </td>
            <td className="border border-gray-800 p-3 text-center text-lg">{totalBoxes}</td>
            <td className="border border-gray-800 p-3 text-center">-</td>
            <td className="border border-gray-800 p-3 text-center text-lg">
              {totalWeight.toFixed(2)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Summary */}
      <div className="border-2 border-gray-800 p-4 mb-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-blue-50 p-3 rounded">
            <p className="font-semibold text-gray-700 mb-1">
              {translations?.totalBoxes || 'Total Boxes/Quantity'}:
            </p>
            <p className="text-2xl font-bold text-blue-700">{totalBoxes}</p>
          </div>
          <div className="bg-green-50 p-3 rounded">
            <p className="font-semibold text-gray-700 mb-1">
              {translations?.totalWeight || 'Total Weight'}:
            </p>
            <p className="text-2xl font-bold text-green-700">{totalWeight.toFixed(2)} kg</p>
          </div>
        </div>
      </div>

      {/* Footer Signatures */}
      <div className="grid grid-cols-3 gap-8 mt-12 pt-8 border-t-2 border-gray-300">
        <div className="text-center">
          <div className="border-t-2 border-gray-800 pt-2 mt-16">
            <p className="font-semibold text-sm">{translations?.receivedBy || 'Received By'}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="border-t-2 border-gray-800 pt-2 mt-16">
            <p className="font-semibold text-sm">{translations?.checkedBy || 'Checked By'}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="border-t-2 border-gray-800 pt-2 mt-16">
            <p className="font-semibold text-sm">
              {translations?.authorizedSignature || 'Authorized Signature'}
            </p>
          </div>
        </div>
      </div>

      {/* Print Date Footer */}
      <div className="mt-6 pt-4 border-t border-gray-300 text-xs text-gray-500 text-center">
        <p>
          {translations?.printedOn || 'Printed on'}: {new Date().toLocaleString('en-IN')}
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
        }
      `}</style>
    </div>
  );
});

ReceiptContent.displayName = 'ReceiptContent';

// Main Print Component
export const PrintReceipt: React.FC<PrintReceiptProps> = (props) => {
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Inward_Receipt_${props.invoiceNumber}`,
    pageStyle: `
      @page {
        size: A4;
        margin: 10mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `,
  });

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-9 flex-1 sm:flex-none px-3 sm:px-4 hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-all duration-200"
        onClick={handlePrint}
      >
        <Printer className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
        <span className="whitespace-nowrap">
          {props.translations?.printReceipt || 'Print Receipt'}
        </span>
      </Button>

      {/* Hidden component for printing */}
      <div style={{ display: 'none' }}>
        <ReceiptContent ref={componentRef} {...props} />
      </div>
    </>
  );
};
