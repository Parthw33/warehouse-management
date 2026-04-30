'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, FileInput, Package, Calendar, User } from 'lucide-react';
import { getInwardEntries } from '@/app/actions/dashboardActions';

interface InwardItem {
  id: string;
  marking: string;
  type: string;
  quantity: number;
  weightPerUnit: number;
  totalWeight: number;
  sample: number;
}

interface InwardEntry {
  id: string;
  invoiceNumber: string;
  customerName: string;
  mobile: string;
  inwardDate: Date;
  items: InwardItem[];
  warehouse?: {
    name: string;
  } | null;
}

export default function InwardEntriesPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<InwardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    loadEntries();
  }, [page]);

  const loadEntries = async () => {
    setLoading(true);
    const result = await getInwardEntries(page, 20);
    if (result.success && result.entries) {
      setEntries(result.entries as InwardEntry[]);
      if (result.pagination) {
        setPagination(result.pagination);
      }
    }
    setLoading(false);
  };

  const getTotalBoxes = (items: InwardItem[]) => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  };

  const getTotalWeight = (items: InwardItem[]) => {
    return items.reduce((sum, item) => sum + item.totalWeight, 0);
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
              <FileInput className="h-6 w-6 sm:h-7 sm:w-7 text-blue-600" />
              Inward Entries
            </h1>
            <p className="text-sm text-gray-600 mt-1">View all inward entry records</p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {/* No Data State */}
      {!loading && entries.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileInput className="h-12 w-12 text-gray-400 mb-3" />
            <p className="text-gray-600 text-center">No inward entries found</p>
          </CardContent>
        </Card>
      )}

      {/* Entries List */}
      {!loading && entries.length > 0 && (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden lg:block">
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Invoice</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Customer</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Items</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Boxes</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Weight</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Warehouse</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {entries.map((entry) => (
                        <tr key={entry.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{entry.invoiceNumber}</td>
                          <td className="px-4 py-3 text-sm">
                            <div>
                              <div className="font-medium text-gray-900">{entry.customerName}</div>
                              <div className="text-xs text-gray-600">{entry.mobile}</div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(entry.inwardDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{entry.items.length}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{getTotalBoxes(entry.items)}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{getTotalWeight(entry.items).toFixed(2)} kg</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{entry.warehouse?.name || 'N/A'}</td>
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
            {entries.map((entry) => (
              <Card key={entry.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base font-semibold text-gray-900">{entry.invoiceNumber}</CardTitle>
                      <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(entry.inwardDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{entry.customerName}</div>
                      <div className="text-xs text-gray-600">{entry.mobile}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                    <div>
                      <div className="text-xs text-gray-600">Items</div>
                      <div className="text-sm font-semibold text-gray-900">{entry.items.length}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600">Boxes</div>
                      <div className="text-sm font-semibold text-gray-900">{getTotalBoxes(entry.items)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600">Total Weight</div>
                      <div className="text-sm font-semibold text-gray-900">{getTotalWeight(entry.items).toFixed(2)} kg</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600">Warehouse</div>
                      <div className="text-sm font-semibold text-gray-900">{entry.warehouse?.name || 'N/A'}</div>
                    </div>
                  </div>

                  {entry.items.length > 0 && (
                    <div className="pt-2 border-t">
                      <div className="text-xs font-medium text-gray-600 mb-2">Items:</div>
                      <div className="space-y-1.5">
                        {entry.items.map((item, idx) => (
                          <div key={item.id} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                            <div className="flex items-center gap-2">
                              <Package className="h-3 w-3 text-gray-400" />
                              <span className="font-medium">{item.marking}</span>
                              <span className="text-gray-600">({item.type})</span>
                            </div>
                            <div className="text-gray-600">
                              {item.quantity} × {item.weightPerUnit} kg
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
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total entries)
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


