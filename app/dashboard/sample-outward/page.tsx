'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, TrendingUp, Calendar, MapPin, Truck, Phone } from 'lucide-react';
import { getSampleOutwardReceipts } from '@/app/actions/dashboardActions';

interface SampleOutwardItem {
  id: string;
  srNo: number;
  invoiceId: string;
  marking: string;
  quantity: number;
  sampleWeight: number;
  totalSampleWeight: number;
}

interface SampleOutwardReceipt {
  id: string;
  date: Date;
  receiptNo: string;
  traderName: string;
  address: string;
  destination: string;
  vehicleNo: string;
  poc?: string | null;
  mobileNumber?: string | null;
  items: SampleOutwardItem[];
}

export default function SampleOutwardPage() {
  const router = useRouter();
  const [receipts, setReceipts] = useState<SampleOutwardReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    loadReceipts();
  }, [page]);

  const loadReceipts = async () => {
    setLoading(true);
    const result = await getSampleOutwardReceipts(page, 20);
    if (result.success && result.receipts) {
      setReceipts(result.receipts as SampleOutwardReceipt[]);
      if (result.pagination) {
        setPagination(result.pagination);
      }
    }
    setLoading(false);
  };

  const getTotalWeight = (items: SampleOutwardItem[]) => {
    return items.reduce((sum, item) => sum + item.totalSampleWeight, 0);
  };

  const getTotalBoxes = (items: SampleOutwardItem[]) => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 md:mb-6">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/dashboard')}
            className="flex-shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="h-6 w-6 sm:h-7 sm:w-7 text-orange-600" />
              Sample Outward
            </h1>
            <p className="text-sm text-gray-600 mt-1">View all sample outward receipts</p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        </div>
      )}

      {/* No Data State */}
      {!loading && receipts.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <TrendingUp className="h-12 w-12 text-gray-400 mb-3" />
            <p className="text-gray-600 text-center">No sample outward receipts found</p>
          </CardContent>
        </Card>
      )}

      {/* Receipts List */}
      {!loading && receipts.length > 0 && (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden lg:block">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Receipt No.
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Trader
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Destination
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Vehicle
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Items
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Boxes
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Total Weight
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {receipts.map((receipt) => (
                        <tr key={receipt.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {receipt.receiptNo}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="font-medium text-gray-900">{receipt.traderName}</div>
                            {receipt.mobileNumber && (
                              <div className="text-xs text-gray-600">{receipt.mobileNumber}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(receipt.date).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{receipt.destination}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{receipt.vehicleNo}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {receipt.items.length}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {getTotalBoxes(receipt.items)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {getTotalWeight(receipt.items).toFixed(2)} kg
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Mobile/Tablet Card View */}
          <div className="lg:hidden space-y-4">
            {receipts.map((receipt) => (
              <Card key={receipt.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base font-semibold text-gray-900">
                        {receipt.receiptNo}
                      </CardTitle>
                      <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(receipt.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="text-xs text-gray-600 w-24">Trader:</div>
                      <div className="text-sm font-medium text-gray-900 flex-1">
                        {receipt.traderName}
                      </div>
                    </div>
                    {receipt.mobileNumber && (
                      <div className="flex items-start gap-2">
                        <Phone className="h-3 w-3 text-gray-400 mt-0.5" />
                        <div className="text-xs text-gray-600">{receipt.mobileNumber}</div>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MapPin className="h-3 w-3 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-xs text-gray-600">To: {receipt.destination}</div>
                        <div className="text-xs text-gray-600 mt-0.5">{receipt.address}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Truck className="h-3 w-3 text-gray-400 mt-0.5" />
                      <div className="text-xs text-gray-600">{receipt.vehicleNo}</div>
                    </div>
                    {receipt.poc && (
                      <div className="flex items-start gap-2">
                        <div className="text-xs text-gray-600 w-24">POC:</div>
                        <div className="text-xs text-gray-900">{receipt.poc}</div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                    <div>
                      <div className="text-xs text-gray-600">Items</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {receipt.items.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600">Boxes</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {getTotalBoxes(receipt.items)}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-xs text-gray-600">Total Weight</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {getTotalWeight(receipt.items).toFixed(2)} kg
                      </div>
                    </div>
                  </div>

                  {receipt.items.length > 0 && (
                    <div className="pt-2 border-t">
                      <div className="text-xs font-medium text-gray-600 mb-2">Items:</div>
                      <div className="space-y-1.5">
                        {receipt.items.map((item) => (
                          <div key={item.id} className="text-xs bg-gray-50 p-2 rounded space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{item.marking}</span>
                              <span className="text-gray-600">Invoice: {item.invoiceId}</span>
                            </div>
                            <div className="flex items-center justify-between text-gray-600">
                              <span>Qty: {item.quantity} boxes</span>
                              <span>Weight: {item.totalSampleWeight.toFixed(2)} kg</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6">
              <div className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total
                receipts)
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

