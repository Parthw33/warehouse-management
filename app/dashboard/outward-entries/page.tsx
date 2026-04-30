'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getOutwardEntries } from '@/app/actions/dashboardActions';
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
  Printer,
  FileOutput,
  Eye,
} from 'lucide-react';
import { format } from 'date-fns';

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
    location?: string;
  } | null;
  createdAt: Date;
}

export default function OutwardEntriesPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<OutwardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 10;

  // Fetch entries
  const fetchEntries = useCallback(
    async (page: number, search: string) => {
      setLoading(true);
      try {
        const result = await getOutwardEntries(page, limit, search, '', '');

        if (result.success && result.entries) {
          setEntries(result.entries as OutwardEntry[]);
          if (result.pagination) {
            setTotalPages(result.pagination.totalPages);
            setTotalCount(result.pagination.total);
            setCurrentPage(result.pagination.page);
          }
        }
      } catch (error) {
        console.error('Error fetching entries:', error);
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  // Initial load
  useEffect(() => {
    fetchEntries(1, '');
  }, [fetchEntries]);

  // Handle real-time search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchEntries(1, searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, fetchEntries]);

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= totalPages) {
        fetchEntries(newPage, searchQuery);
      }
    },
    [totalPages, searchQuery, fetchEntries]
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Outward Entries</h1>
          <p className="text-muted-foreground">View and manage all outward dispatch records</p>
        </div>
        <Button onClick={() => router.push('/outward')}>
          <FileOutput className="mr-2 h-4 w-4" />
          New Entry
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
            <p className="text-xs text-muted-foreground">outward entries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Boxes</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {entries.reduce((sum, e) => sum + e.totalBoxes, 0)}
            </div>
            <p className="text-xs text-muted-foreground">boxes dispatched</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Weight</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {entries.reduce((sum, e) => sum + e.totalWeight, 0).toFixed(2)}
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
            {entries.length > 0 ? (
              <>
                <div className="text-lg font-bold">{entries[0].receiptNumber}</div>
                <p className="text-xs text-muted-foreground">{entries[0].partyName}</p>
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
          <CardTitle>Recent Entries</CardTitle>
          <CardDescription>
            A list of all outward entries with search and pagination
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search Bar */}
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by receipt, dealer, vehicle..."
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
              {entries.length === 0 ? (
                <div className="text-center py-12">
                  <FileOutput className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No entries found</h3>
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'Try adjusting your search criteria'
                      : 'Start by creating a new outward entry'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="block md:hidden space-y-4">
                    {entries.map((entry) => (
                      <Card key={entry.id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-sm">{entry.receiptNumber}</p>
                              <p className="text-sm text-muted-foreground">{entry.partyName}</p>
                            </div>
                            <Badge variant={entry.status === 'completed' ? 'default' : 'secondary'}>
                              {entry.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <p className="text-muted-foreground">Boxes</p>
                              <p className="font-medium">{entry.totalBoxes}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Weight</p>
                              <p className="font-medium">{entry.totalWeight.toFixed(2)} kg</p>
                            </div>
                            <div className="col-span-2">
                              <p className="text-muted-foreground">Date</p>
                              <p className="font-medium">
                                {format(new Date(entry.outwardDate), 'MMM dd, yyyy')}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() =>
                              router.push(`/dashboard/outward-entries/${entry.receiptNumber}`)
                            }
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Desktop table */}
                  <div className="hidden md:block rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Receipt No.</TableHead>
                          <TableHead>Dealer</TableHead>
                          <TableHead>Vehicle</TableHead>
                          <TableHead>Items</TableHead>
                          <TableHead>Boxes</TableHead>
                          <TableHead>Weight (kg)</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {entries.map((entry) => (
                          <TableRow
                            key={entry.id}
                            className="cursor-pointer hover:bg-gray-50"
                            onClick={() =>
                              router.push(`/dashboard/outward-entries/${entry.receiptNumber}`)
                            }
                          >
                            <TableCell className="font-medium">{entry.receiptNumber}</TableCell>
                            <TableCell>{entry.partyName}</TableCell>
                            <TableCell>{entry.vehicleNumber || 'N/A'}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{entry.items.length}</Badge>
                            </TableCell>
                            <TableCell>{entry.totalBoxes}</TableCell>
                            <TableCell>{entry.totalWeight.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge
                                variant={entry.status === 'completed' ? 'default' : 'secondary'}
                              >
                                {entry.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {format(new Date(entry.outwardDate), 'MMM dd, yyyy')}
                            </TableCell>
                            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  router.push(`/dashboard/outward-entries/${entry.receiptNumber}`)
                                }
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                    <div className="text-sm text-muted-foreground">
                      Showing {(currentPage - 1) * limit + 1} to{' '}
                      {Math.min(currentPage * limit, totalCount)} of {totalCount} entries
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
