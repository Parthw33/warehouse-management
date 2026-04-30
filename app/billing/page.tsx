'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getBills, getBillingStats } from '@/app/actions/billingActions';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Search,
  FileText,
  ChevronLeft,
  ChevronRight,
  Eye,
  Receipt,
  DollarSign,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { format } from 'date-fns';

interface Bill {
  id: string;
  billNumber: string;
  billDate: Date;
  customerName: string;
  transactionRef: string;
  taxableAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: string;
  gstType?: string;
}

interface Stats {
  total: { amount: number; paid: number; balance: number; count: number };
  monthly: { amount: number; count: number };
  pending: { balance: number; count: number };
  paid: { amount: number; count: number };
  partial: { amount: number; paid: number; balance: number; count: number };
}

export default function BillingPage() {
  const router = useRouter();
  const [bills, setBills] = useState<Bill[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 10;

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const result = await getBillingStats();
      if (result.success && result.stats) {
        setStats(result.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  // Fetch bills
  const fetchBills = useCallback(
    async (page: number, search: string, status: string) => {
      setLoading(true);
      try {
        const statusParam = status === 'all' ? '' : status;
        const result = await getBills(page, limit, search, statusParam, '', '');

        if (result.success && result.bills) {
          setBills(result.bills as Bill[]);
          if (result.pagination) {
            setTotalPages(result.pagination.totalPages);
            setTotalCount(result.pagination.total);
            setCurrentPage(result.pagination.page);
          }
        }
      } catch (error) {
        console.error('Error fetching bills:', error);
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  // Initial load
  useEffect(() => {
    fetchStats();
    fetchBills(1, '', 'all');
  }, [fetchStats, fetchBills]);

  // Handle real-time search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchBills(1, searchQuery, statusFilter);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, fetchBills]);

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= totalPages) {
        fetchBills(newPage, searchQuery, statusFilter);
      }
    },
    [totalPages, searchQuery, statusFilter, fetchBills]
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-600">Paid</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-600">Partial</Badge>;
      case 'pending':
        return <Badge variant="destructive">Pending</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Invoices</h1>
          <p className="text-muted-foreground">Manage warehouse service billing</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Billed</CardTitle>
              <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.total.amount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{stats.total.count} bills</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collected</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ₹{stats.total.paid.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">{stats.paid.count} paid bills</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                ₹{stats.total.balance.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.pending.count + stats.partial.count} pending
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.monthly.amount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{stats.monthly.count} bills</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bills Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Bills</CardTitle>
          <CardDescription>View and manage all billing invoices</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by bill no, customer, reference..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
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
              {bills.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No bills found</h3>
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'Try adjusting your search criteria'
                      : 'Start by generating bills for outward entries'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="block md:hidden space-y-4">
                    {bills.map((bill) => (
                      <Card key={bill.id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-sm">{bill.billNumber}</p>
                              <p className="text-sm text-muted-foreground">{bill.customerName}</p>
                            </div>
                            {getStatusBadge(bill.paymentStatus)}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <p className="text-muted-foreground">Total</p>
                              <p className="font-bold">₹{bill.totalAmount.toFixed(2)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Balance</p>
                              <p className="font-bold text-orange-600">
                                ₹{bill.balanceAmount.toFixed(2)}
                              </p>
                            </div>
                            <div className="col-span-2">
                              <p className="text-muted-foreground">Date</p>
                              <p className="font-medium">
                                {format(new Date(bill.billDate), 'MMM dd, yyyy')}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => router.push(`/billing/${bill.billNumber}`)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View Bill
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
                          <TableHead>Bill Number</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Reference</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="text-right">Total Amount</TableHead>
                          <TableHead className="text-right">Paid</TableHead>
                          <TableHead className="text-right">Balance</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bills.map((bill) => (
                          <TableRow
                            key={bill.id}
                            className="cursor-pointer hover:bg-gray-50"
                            onClick={() => router.push(`/billing/${bill.billNumber}`)}
                          >
                            <TableCell className="font-medium">{bill.billNumber}</TableCell>
                            <TableCell>{bill.customerName}</TableCell>
                            <TableCell>{bill.transactionRef}</TableCell>
                            <TableCell>{format(new Date(bill.billDate), 'MMM dd, yyyy')}</TableCell>
                            <TableCell className="text-right font-bold">
                              ₹{bill.totalAmount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-green-600">
                              ₹{bill.paidAmount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right text-orange-600 font-bold">
                              ₹{bill.balanceAmount.toFixed(2)}
                            </TableCell>
                            <TableCell>{getStatusBadge(bill.paymentStatus)}</TableCell>
                            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push(`/billing/${bill.billNumber}`)}
                              >
                                <Eye className="h-4 w-4" />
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
                      {Math.min(currentPage * limit, totalCount)} of {totalCount} bills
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

