'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Printer, X, Loader2, CheckCircle } from 'lucide-react';
import { getOutwardEntryByReceiptNumber } from '@/app/actions/outwardActions';
import { getWarehouseWithCache } from '@/lib/warehouseCache';

interface OutwardReceiptProps {
  receiptNumber: string;
  onClose?: () => void;
}

export function OutwardReceipt({ receiptNumber, onClose }: Readonly<OutwardReceiptProps>) {
  const componentRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [outwardData, setOutwardData] = useState<any>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Outward_Receipt_${receiptNumber}`,
  });

  useEffect(() => {
    loadOutwardData();
  }, [receiptNumber]);

  const loadOutwardData = async () => {
    setLoading(true);
    const result = await getOutwardEntryByReceiptNumber(receiptNumber);
    if (result.success && result.entry) {
      let entryData = result.entry;

      // If no warehouse is linked to the outward entry, get from cache or server
      if (!entryData.warehouse) {
        const warehouseResult = await getWarehouseWithCache();
        if (warehouseResult.success && warehouseResult.warehouse) {
          entryData = {
            ...entryData,
            warehouse: {
              name: warehouseResult.warehouse.name,
              location: warehouseResult.warehouse.location,
              gstin: warehouseResult.warehouse.gstin,
              contactNumber: warehouseResult.warehouse.contactNumber,
            },
          };
        }
      }

      setOutwardData(entryData);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!outwardData) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <p className="text-red-500 mb-4 text-sm sm:text-base">Failed to load outward entry</p>
          {onClose && (
            <Button onClick={onClose} className="text-xs sm:text-sm">
              Go Back
            </Button>
          )}
        </div>
      </div>
    );
  }

  const totalBoxes = outwardData.totalBoxes;
  const totalWeight = outwardData.totalWeight;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Action Buttons */}
      <div className="sticky top-0 z-10 bg-white border-b shadow-sm">
        <div className="container mx-auto p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
              <span className="font-medium text-sm sm:text-base">
                Outward Entry Created Successfully!
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handlePrint}
                className="flex items-center gap-2 flex-1 sm:flex-initial text-xs sm:text-sm"
              >
                <Printer className="h-3 w-3 sm:h-4 sm:w-4" />
                Print
              </Button>
              {onClose && (
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 sm:flex-initial text-xs sm:text-sm"
                >
                  <X className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  Close
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Preview */}
      <div className="container mx-auto p-3 sm:p-6 md:p-8">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="p-0">
            {/* Printable Content */}
            <div ref={componentRef} className="p-4 sm:p-6 md:p-8 bg-white">
              <style>
                {`
                  @media print {
                    @page { margin: 0.5in; }
                    body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
                    /* Always show table view on print, hide mobile cards */
                    .mobile-card-view { display: none !important; }
                    .desktop-table-view { display: block !important; }
                  }
                `}
              </style>

              {/* Header */}
              <div className="border-b-2 border-gray-800 pb-3 sm:pb-4 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1">
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
                      {outwardData.warehouse?.name || 'WarehousePro'}
                    </h1>
                    {outwardData.warehouse?.location && (
                      <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        {outwardData.warehouse.location}
                      </p>
                    )}
                    {outwardData.warehouse?.gstin && (
                      <p className="text-xs sm:text-sm text-gray-600">
                        GSTIN: {outwardData.warehouse.gstin}
                      </p>
                    )}
                    {outwardData.warehouse?.contactNumber && (
                      <p className="text-xs sm:text-sm text-gray-600">
                        Contact: {outwardData.warehouse.contactNumber}
                      </p>
                    )}
                  </div>
                  <div className="text-left sm:text-right">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">
                      OUTWARD RECEIPT
                    </h2>
                    <p className="text-base sm:text-lg font-semibold text-blue-600 mt-1 sm:mt-2">
                      {receiptNumber}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      Date: {new Date(outwardData.outwardDate).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Party Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-gray-500 uppercase mb-2">
                    Party Details
                  </h3>
                  <div className="border border-gray-300 rounded-lg p-3 sm:p-4 bg-gray-50">
                    <p className="font-bold text-base sm:text-lg text-gray-800">
                      {outwardData.dealer.name}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      Mobile: {outwardData.dealer.mobile}
                    </p>
                    {outwardData.dealer.address && (
                      <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        {outwardData.dealer.address}
                      </p>
                    )}
                    {outwardData.dealer.gst && (
                      <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        GST: {outwardData.dealer.gst}
                      </p>
                    )}
                  </div>
                </div>

                {/* Delivery Details */}
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-gray-500 uppercase mb-2">
                    Delivery Details
                  </h3>
                  <div className="border border-gray-300 rounded-lg p-3 sm:p-4 bg-gray-50">
                    {outwardData.deliveredBy && (
                      <p className="text-xs sm:text-sm text-gray-700">
                        <span className="font-medium">Delivered By:</span> {outwardData.deliveredBy}
                      </p>
                    )}
                    {outwardData.vehicleNumber && (
                      <p className="text-xs sm:text-sm text-gray-700 mt-1">
                        <span className="font-medium">Vehicle No:</span> {outwardData.vehicleNumber}
                      </p>
                    )}
                    {outwardData.driverName && (
                      <p className="text-xs sm:text-sm text-gray-700 mt-1">
                        <span className="font-medium">Driver:</span> {outwardData.driverName}
                      </p>
                    )}
                    {outwardData.driverMobile && (
                      <p className="text-xs sm:text-sm text-gray-700 mt-1">
                        <span className="font-medium">Driver Mobile:</span>{' '}
                        {outwardData.driverMobile}
                      </p>
                    )}
                    {!outwardData.deliveredBy && !outwardData.vehicleNumber && (
                      <p className="text-xs sm:text-sm text-gray-500 italic">
                        No delivery details provided
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="mb-4 sm:mb-6">
                <h3 className="text-xs sm:text-sm font-semibold text-gray-500 uppercase mb-2 sm:mb-3">
                  Dispatched Items
                </h3>

                {/* Desktop Table View */}
                <div className="hidden sm:block desktop-table-view">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold">
                          Sr.No
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold">
                          Marking
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold">
                          Type
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-center text-sm font-semibold">
                          Quantity (Boxes)
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-right text-sm font-semibold">
                          Weight/Box (kg)
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-right text-sm font-semibold">
                          Total Weight (kg)
                        </th>
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-semibold">
                          Inward Ref.
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {outwardData.items.map((item: any, index: number) => (
                        <tr key={item.id}>
                          <td className="border border-gray-300 px-4 py-2 text-sm">{index + 1}</td>
                          <td className="border border-gray-300 px-4 py-2 text-sm font-medium">
                            {item.marking}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-sm">{item.type}</td>
                          <td className="border border-gray-300 px-4 py-2 text-sm text-center font-medium">
                            {item.quantity}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-sm text-right">
                            {item.weightPerBox.toFixed(2)}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-sm text-right font-medium">
                            {item.totalWeight.toFixed(2)}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-xs text-gray-600">
                            {item.inwardItem?.inwardEntry?.invoiceNumber || 'N/A'}
                          </td>
                        </tr>
                      ))}
                      {/* Total Row */}
                      <tr className="bg-gray-50 font-semibold">
                        <td
                          colSpan={3}
                          className="border border-gray-300 px-4 py-2 text-sm text-right"
                        >
                          TOTAL
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-sm text-center font-bold text-blue-600">
                          {totalBoxes}
                        </td>
                        <td className="border border-gray-300 px-4 py-2"></td>
                        <td className="border border-gray-300 px-4 py-2 text-sm text-right font-bold text-green-600">
                          {totalWeight.toFixed(2)}
                        </td>
                        <td className="border border-gray-300 px-4 py-2"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="sm:hidden space-y-3 mobile-card-view">
                  {outwardData.items.map((item: any, index: number) => (
                    <div key={item.id} className="border border-gray-300 rounded-lg p-3 bg-gray-50">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-xs font-semibold">
                              {index + 1}
                            </span>
                            <span className="font-bold text-sm text-gray-800">{item.marking}</span>
                          </div>
                          <p className="text-xs text-gray-600">{item.type}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-300">
                        <div>
                          <p className="text-xs text-gray-500">Quantity</p>
                          <p className="font-semibold text-sm text-blue-600">
                            {item.quantity} boxes
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Weight/Box</p>
                          <p className="font-medium text-sm">{item.weightPerBox.toFixed(2)} kg</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Total Weight</p>
                          <p className="font-semibold text-sm text-green-600">
                            {item.totalWeight.toFixed(2)} kg
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Inward Ref.</p>
                          <p className="font-medium text-xs text-gray-700 truncate">
                            {item.inwardItem?.inwardEntry?.invoiceNumber || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Total Summary Card for Mobile */}
                  <div className="border-2 border-gray-400 rounded-lg p-3 bg-white">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
                          Total Boxes
                        </p>
                        <p className="text-xl font-bold text-blue-600">{totalBoxes}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase font-semibold mb-1">
                          Total Weight
                        </p>
                        <p className="text-xl font-bold text-green-600">
                          {totalWeight.toFixed(2)} kg
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Remarks */}
              {outwardData.remarks && (
                <div className="mb-4 sm:mb-6">
                  <h3 className="text-xs sm:text-sm font-semibold text-gray-500 uppercase mb-2">
                    Remarks
                  </h3>
                  <div className="border border-gray-300 rounded-lg p-2 sm:p-3 bg-gray-50">
                    <p className="text-xs sm:text-sm text-gray-700">{outwardData.remarks}</p>
                  </div>
                </div>
              )}

              {/* Signatures */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-gray-300">
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12 sm:mt-16">
                    <p className="text-xs sm:text-sm font-medium text-gray-700">Prepared By</p>
                    {outwardData.createdBy?.name && (
                      <p className="text-xs text-gray-500 mt-1">{outwardData.createdBy.name}</p>
                    )}
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12 sm:mt-16">
                    <p className="text-xs sm:text-sm font-medium text-gray-700">
                      Authorized Signatory
                    </p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t border-gray-400 pt-2 mt-12 sm:mt-16">
                    <p className="text-xs sm:text-sm font-medium text-gray-700">
                      Receiver's Signature
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-6 sm:mt-8 text-center text-xs text-gray-500">
                <p>This is a computer-generated receipt and does not require a signature.</p>
                <p className="mt-1">Generated on: {new Date().toLocaleString('en-GB')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
