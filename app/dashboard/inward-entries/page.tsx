'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getRecentInwardEntries, getInwardStats } from '@/app/actions/inwardActions';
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
  MapPin,
} from 'lucide-react';
import { format } from 'date-fns';

interface InwardEntry {
  id: string;
  invoiceNumber: string;
  customerName: string;
  mobile: string;
  inwardDate: Date;
  createdAt: Date;
  items: Array<{
    id: string;
    type: string;
    marking: string;
    quantity: number;
    weightPerUnit: number;
    totalWeight: number;
    note: string | null;
  }>;
  warehouse: {
    id: string;
    name: string;
  } | null;
}

interface Stats {
  todayCount: number;
  weekCount: number;
  monthCount: number;
  totalCount: number;
  totalItems: number;
  latestEntry: {
    invoiceNumber: string;
    customerName: string;
    createdAt: Date;
  } | null;
}

export default function InwardEntriesPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<InwardEntry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 10;

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const result = await getInwardStats();
      if (result.success && result.data) {
        setStats(result.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  // Fetch entries
  const fetchEntries = useCallback(
    async (page: number, search: string) => {
      setLoading(true);
      try {
        const result = await getRecentInwardEntries({
          page,
          limit,
          search,
        });

        if (result.success && result.data) {
          setEntries(result.data.entries);
          setTotalPages(result.data.pagination.totalPages);
          setTotalCount(result.data.pagination.totalCount);
          setCurrentPage(result.data.pagination.currentPage);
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
    fetchStats();
    fetchEntries(1, '');
  }, [fetchStats, fetchEntries]);

  // Handle real-time search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchEntries(1, searchQuery);
    }, 300); // Debounce by 300ms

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

  // View details
  const handleViewDetails = useCallback(
    (invoiceNumber: string) => {
      router.push(`/dashboard/inward-entries/${invoiceNumber}`);
    },
    [router]
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inward Entries</h1>
          <p className="text-muted-foreground">View and manage all inward inventory entries</p>
        </div>
        <Button onClick={() => router.push('/inward')}>
          <Package className="mr-2 h-4 w-4" />
          New Entry
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats ? (
              <>
                <div className="text-2xl font-bold">{stats.todayCount}</div>
                <p className="text-xs text-muted-foreground">entries today</p>
              </>
            ) : (
              <Skeleton className="h-8 w-20" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats ? (
              <>
                <div className="text-2xl font-bold">{stats.weekCount}</div>
                <p className="text-xs text-muted-foreground">entries this week</p>
              </>
            ) : (
              <Skeleton className="h-8 w-20" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats ? (
              <>
                <div className="text-2xl font-bold">{stats.monthCount}</div>
                <p className="text-xs text-muted-foreground">entries this month</p>
              </>
            ) : (
              <Skeleton className="h-8 w-20" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {stats ? (
              <>
                <div className="text-2xl font-bold">{stats.totalItems}</div>
                <p className="text-xs text-muted-foreground">items in inventory</p>
              </>
            ) : (
              <Skeleton className="h-8 w-20" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Entries</CardTitle>
          <CardDescription>A list of all inward entries with search and pagination</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search Bar */}
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by invoice, customer, or mobile..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }, (_, i) => `skeleton-${i}`).map((key) => (
                <Skeleton key={key} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <>
              {entries.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No entries found</h3>
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'Try adjusting your search criteria'
                      : 'Start by creating a new inward entry'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile-friendly cards for small screens */}
                  <div className="block md:hidden space-y-4">
                    {entries.map((entry) => {
                      const totalWeight = entry.items.reduce(
                        (sum, item) => sum + item.totalWeight,
                        0
                      );
                      return (
                        <Card key={entry.id} className="p-4">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-semibold text-sm">{entry.invoiceNumber}</p>
                                <p className="text-sm text-muted-foreground">
                                  {entry.customerName}
                                </p>
                              </div>
                              <Badge variant="secondary" className="text-xs">
                                {entry.items.length} items
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <p className="text-muted-foreground">Mobile</p>
                                <p className="font-medium">{entry.mobile}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Weight</p>
                                <p className="font-medium">{totalWeight.toFixed(2)} kg</p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-muted-foreground">Date</p>
                                <p className="font-medium">
                                  {format(new Date(entry.inwardDate), 'MMM dd, yyyy')}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => handleViewDetails(entry.invoiceNumber)}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                className="flex-1"
                                onClick={() =>
                                  router.push(
                                    `/dashboard/inventory/assign-location?invoice=${entry.invoiceNumber}`
                                  )
                                }
                              >
                                <MapPin className="h-3 w-3 mr-1" />
                                Assign
                              </Button>
                            </div>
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
                          <TableHead className="min-w-[140px]">Invoice Number</TableHead>
                          <TableHead className="min-w-[120px]">Customer</TableHead>
                          <TableHead className="min-w-[110px]">Mobile</TableHead>
                          <TableHead className="min-w-[80px]">Items</TableHead>
                          <TableHead className="min-w-[100px]">Total Weight</TableHead>
                          <TableHead className="min-w-[110px]">Date</TableHead>
                          <TableHead className="text-right min-w-[160px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {entries.map((entry) => {
                          const totalWeight = entry.items.reduce(
                            (sum, item) => sum + item.totalWeight,
                            0
                          );
                          return (
                            <TableRow key={entry.id}>
                              <TableCell className="font-medium">{entry.invoiceNumber}</TableCell>
                              <TableCell>{entry.customerName}</TableCell>
                              <TableCell>{entry.mobile}</TableCell>
                              <TableCell>
                                <Badge variant="secondary">{entry.items.length} items</Badge>
                              </TableCell>
                              <TableCell>{totalWeight.toFixed(2)} kg</TableCell>
                              <TableCell>
                                {format(new Date(entry.inwardDate), 'MMM dd, yyyy')}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleViewDetails(entry.invoiceNumber)}
                                  >
                                    <Eye className="h-4 w-4 mr-1" />
                                    View
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      router.push(
                                        `/dashboard/inventory/assign-location?invoice=${entry.invoiceNumber}`
                                      )
                                    }
                                  >
                                    <MapPin className="h-4 w-4 mr-1" />
                                    Assign
                                  </Button>
                                </div>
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
                              key={`page-${pageNum}`}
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
