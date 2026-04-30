'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ArrowLeft,
  Loader2,
  FileOutput,
  Calendar,
  User,
  Truck,
  Package,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { getOutwardEntries, getOutwardEntryById } from '@/app/actions/dashboardActions';
import { OutwardReceipt } from '@/app/outward/components/OutwardReceipt';

interface OutwardItem {
  id: string;
  marking: string;
  type: string;
  quantity: number;
  weightPerBox: number;
  totalWeight: number;
}

interface OutwardEntry {
  id: string;
  receiptNumber: string;
  outwardDate: Date;
  partyName: string;
  deliveredBy?: string | null;
  vehicleNumber?: string | null;
  driverName?: string | null;
  driverMobile?: string | null;
  remarks?: string | null;
  totalBoxes: number;
  totalWeight: number;
  status: string;
  items: OutwardItem[];
  dealer: {
    name: string;
    mobile: string;
  };
  warehouse?: {
    name: string;
  } | null;
}

export default function OutwardEntriesPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<OutwardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // Search and filter states
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [printReceiptNumber, setPrintReceiptNumber] = useState<string | null>(null);

  useEffect(() => {
    loadEntries();
  }, [page, search, fromDate, toDate]);

  const loadEntries = async () => {
    setLoading(true);
    const result = await getOutwardEntries(page, 20, search, fromDate, toDate);
    if (result.success && result.entries) {
      setEntries(result.entries as OutwardEntry[]);
      if (result.pagination) {
        setPagination(result.pagination);
      }
    }
    setLoading(false);
  };

  const handleClearFilters = () => {
    setSearch('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const handlePrint = (receiptNumber: string) => {
    setPrintReceiptNumber(receiptNumber);
  };

  if (printReceiptNumber) {
    return (
      <OutwardReceipt
        receiptNumber={printReceiptNumber}
        onClose={() => setPrintReceiptNumber(null)}
      />
    );
  }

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
              <FileOutput className="h-6 w-6 sm:h-7 sm:w-7 text-purple-600" />
              Outward Entries
            </h1>
            <p className="text-sm text-gray-600 mt-1">View all outward dispatch records</p>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2">
              <Label className="text-sm">Search</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by receipt, dealer, vehicle..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm">From Date</Label>
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-sm">To Date</Label>
              <Input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
                className="mt-1"
              />
            </div>
          </div>
          {(search || fromDate || toDate) && (
            <Button variant="outline" size="sm" onClick={handleClearFilters} className="mt-3">
              <X className="h-3 w-3 mr-1" />
              Clear Filters
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
        </div>
      )}

      {/* No Data State */}
      {!loading && entries.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileOutput className="h-12 w-12 text-gray-400 mb-3" />
            <p className="text-gray-600 text-center">
              {search || fromDate || toDate
                ? 'No entries match your filters'
                : 'No outward entries found'}
            </p>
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
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Receipt No.
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Dealer
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Items
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Boxes
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Weight
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Vehicle
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                          Status
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {entries.map((entry) => (
                        <tr key={entry.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {entry.receiptNumber}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="font-medium text-gray-900">{entry.partyName}</div>
                            <div className="text-xs text-gray-600">{entry.dealer.mobile}</div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(entry.outwardDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{entry.items.length}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{entry.totalBoxes}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {entry.totalWeight.toFixed(2)} kg
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {entry.vehicleNumber || 'N/A'}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                entry.status === 'completed'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {entry.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePrint(entry.receiptNumber)}
                              className="text-xs"
                            >
                              <Printer className="h-3 w-3 mr-1" />
                              Print
                            </Button>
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
            {entries.map((entry) => (
              <Card key={entry.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base font-semibold text-gray-900">
                        {entry.receiptNumber}
                      </CardTitle>
                      <div className="flex items-center gap-1 text-xs text-gray-600 mt-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(entry.outwardDate).toLocaleDateString()}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        entry.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {entry.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">{entry.partyName}</div>
                      <div className="text-xs text-gray-600">{entry.dealer.mobile}</div>
                    </div>
                  </div>

                  {entry.vehicleNumber && (
                    <div className="flex items-start gap-2">
                      <Truck className="h-4 w-4 text-gray-400 mt-0.5" />
                      <div>
                        <div className="text-sm text-gray-900">{entry.vehicleNumber}</div>
                        {entry.driverName && (
                          <div className="text-xs text-gray-600">{entry.driverName}</div>
                        )}
                      </div>
                    </div>
                  )}

                  {entry.deliveredBy && (
                    <div className="text-xs text-gray-600">Delivered by: {entry.deliveredBy}</div>
                  )}

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                    <div>
                      <div className="text-xs text-gray-600">Items</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {entry.items.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600">Boxes</div>
                      <div className="text-sm font-semibold text-gray-900">{entry.totalBoxes}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600">Total Weight</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {entry.totalWeight.toFixed(2)} kg
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600">Warehouse</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {entry.warehouse?.name || 'N/A'}
                      </div>
                    </div>
                  </div>

                  {entry.items.length > 0 && (
                    <div className="pt-2 border-t">
                      <div className="text-xs font-medium text-gray-600 mb-2">Items:</div>
                      <div className="space-y-1.5">
                        {entry.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded"
                          >
                            <div className="flex items-center gap-2">
                              <Package className="h-3 w-3 text-gray-400" />
                              <span className="font-medium">{item.marking}</span>
                              <span className="text-gray-600">({item.type})</span>
                            </div>
                            <div className="text-gray-600">
                              {item.quantity} × {item.weightPerBox} kg
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry.remarks && (
                    <div className="pt-2 border-t">
                      <div className="text-xs font-medium text-gray-600 mb-1">Remarks:</div>
                      <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
                        {entry.remarks}
                      </div>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePrint(entry.receiptNumber)}
                    className="w-full mt-2"
                  >
                    <Printer className="h-3 w-3 mr-1" />
                    Print Receipt
                  </Button>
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
