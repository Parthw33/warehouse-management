'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getSampleInwardReceipts } from '@/app/actions/dashboardActions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search,
  Package,
  Calendar,
  TrendingUp,
  FileText,
  ChevronLeft,
  ChevronRight,
  Eye,
  Printer,
} from 'lucide-react';
import { format } from 'date-fns';

interface SampleInwardItem {
  id: string;
  srNo: number;
  invoiceId: string;
  marking: string;
  boxesOut: number;
  boxesIn: number;
  sampleQtyOut: number;
  sampleQtyIn: number;
  totalSampleWeightOut: number;
  totalSampleWeightIn: number;
}

interface SampleInwardReceipt {
  id: string;
  date: Date;
  receiptNo: string;
  traderName: string;
  address: string;
  from: string;
  vehicleNo: string;
  outwardReceiptNo: string;
  poc?: string | null;
  mobileNumber?: string | null;
  note?: string | null;
  items: SampleInwardItem[];
  createdAt: Date;
}

export default function SampleInwardEntriesPage() {
  const router = useRouter();
  const [receipts, setReceipts] = useState<SampleInwardReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 10;

  // Fetch receipts
  const fetchReceipts = useCallback(
    async (page: number, search: string) => {
      setLoading(true);
      try {
        const result = await getSampleInwardReceipts(page, limit, search, '', '');

        if (result.success && result.receipts) {
          setReceipts(result.receipts as SampleInwardReceipt[]);
          if (result.pagination) {
            setTotalPages(result.pagination.totalPages);
            setTotalCount(result.pagination.total);
            setCurrentPage(result.pagination.page);
          }
        }
      } catch (error) {
        console.error('Error fetching receipts:', error);
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  // Initial load
  useEffect(() => {
    fetchReceipts(1, '');
  }, [fetchReceipts]);

  // Handle real-time search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchReceipts(1, searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, fetchReceipts]);

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= totalPages) {
        fetchReceipts(newPage, searchQuery);
      }
    },
    [totalPages, searchQuery, fetchReceipts]
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sample Inward Entries</h1>
          <p className="text-muted-foreground">View and manage all sample inward receipts</p>
        </div>
        <Button onClick={() => router.push('/sample/inward')}>
          <Package className="mr-2 h-4 w-4" />
          New Entry
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Receipts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
            <p className="text-xs text-muted-foreground">sample inward receipts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {receipts.reduce((sum, r) => sum + r.items.length, 0)}
            </div>
            <p className="text-xs text-muted-foreground">items processed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Weight</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {receipts
                .reduce(
                  (sum, r) => sum + r.items.reduce((s, i) => s + i.totalSampleWeightIn, 0),
                  0
                )
                .toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">kg total weight</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Latest Entry</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {receipts.length > 0 ? (
              <>
                <div className="text-lg font-bold">{receipts[0].receiptNo}</div>
                <p className="text-xs text-muted-foreground">{receipts[0].traderName}</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No entries yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Receipts</CardTitle>
          <CardDescription>A list of all sample inward receipts with search and pagination</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search Bar */}
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by receipt no, trader, vehicle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <>
              {receipts.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No receipts found</h3>
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'Try adjusting your search criteria'
                      : 'Start by creating a new sample inward receipt'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="block md:hidden space-y-4">
                    {receipts.map((receipt) => {
                      const totalWeight = receipt.items.reduce(
                        (sum, item) => sum + item.totalSampleWeightIn,
                        0
                      );
                      return (
                        <Card key={receipt.id} className="p-4">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-semibold text-sm">{receipt.receiptNo}</p>
                                <p className="text-sm text-muted-foreground">{receipt.traderName}</p>
                              </div>
                              <Badge variant="secondary" className="text-xs">
                                {receipt.items.length} items
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <p className="text-muted-foreground">From</p>
                                <p className="font-medium">{receipt.from}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Weight</p>
                                <p className="font-medium">{totalWeight.toFixed(2)} kg</p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-muted-foreground">Date</p>
                                <p className="font-medium">
                                  {format(new Date(receipt.date), 'MMM dd, yyyy')}
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full"
                              onClick={() => router.push(`/dashboard/sample-inward-entries/${receipt.id}`)}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              View Details
                            </Button>
                          </div>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Desktop table */}
                  <div className="hidden md:block rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Receipt No.</TableHead>
                          <TableHead>Trader</TableHead>
                          <TableHead>From</TableHead>
                          <TableHead>Vehicle</TableHead>
                          <TableHead>Items</TableHead>
                          <TableHead>Weight (kg)</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {receipts.map((receipt) => {
                          const totalWeight = receipt.items.reduce(
                            (sum, item) => sum + item.totalSampleWeightIn,
                            0
                          );
                          return (
                            <TableRow
                              key={receipt.id}
                              className="cursor-pointer hover:bg-gray-50"
                              onClick={() => router.push(`/dashboard/sample-inward-entries/${receipt.id}`)}
                            >
                              <TableCell className="font-medium">{receipt.receiptNo}</TableCell>
                              <TableCell>{receipt.traderName}</TableCell>
                              <TableCell>{receipt.from}</TableCell>
                              <TableCell>{receipt.vehicleNo}</TableCell>
                              <TableCell>
                                <Badge variant="secondary">{receipt.items.length}</Badge>
                              </TableCell>
                              <TableCell>{totalWeight.toFixed(2)}</TableCell>
                              <TableCell>{format(new Date(receipt.date), 'MMM dd, yyyy')}</TableCell>
                              <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => router.push(`/dashboard/sample-inward-entries/${receipt.id}`)}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                    <div className="text-sm text-muted-foreground">
                      Showing {(currentPage - 1) * limit + 1} to{' '}
                      {Math.min(currentPage * limit, totalCount)} of {totalCount} receipts
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span className="hidden sm:inline">Previous</span>
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(totalPages, 3) }).map((_, i) => {
                          const pageNum = i + 1;
                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => handlePageChange(pageNum)}
                              className="min-w-[40px]"
                            >
                              {pageNum}
                            </Button>
                          );
                        })}
                        {totalPages > 3 && <span className="px-2">...</span>}
                        {totalPages > 3 && (
                          <Button
                            variant={currentPage === totalPages ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handlePageChange(totalPages)}
                            className="min-w-[40px]"
                          >
                            {totalPages}
                          </Button>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

