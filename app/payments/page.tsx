'use client';

import { useState, useEffect, useCallback } from 'react';
import { getPayments, getPaymentStats, deletePayment } from '@/app/actions/paymentActions';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Search,
  Calendar,
  TrendingUp,
  FileText,
  ChevronLeft,
  ChevronRight,
  Edit,
  Trash2,
  DollarSign,
  Banknote,
  CreditCard,
  Wallet,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { PaymentInstructions } from '@/components/payments/PaymentInstructions';

interface Payment {
  id: string;
  category: string;
  transactionRef: string;
  customerName: string;
  paymentType: string;
  paymentDate: Date;
  amount: number;
  notes?: string;
  transactionId_UPI?: string;
  utrNumber?: string;
  chequeNumber?: string;
  createdByName: string;
  createdAt: Date;
}

interface Stats {
  total: { amount: number; count: number };
  inward: { amount: number; count: number };
  outward: { amount: number; count: number };
  monthly: { amount: number; count: number };
  byType: {
    cash: { amount: number; count: number };
    upi: { amount: number; count: number };
    netBanking: { amount: number; count: number };
    cheque: { amount: number; count: number };
  };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<string | null>(null);
  const limit = 10;

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const result = await getPaymentStats();
      if (result.success && result.stats) {
        setStats(result.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  // Fetch payments
  const fetchPayments = useCallback(
    async (page: number, search: string, category: string) => {
      setLoading(true);
      try {
        const categoryParam = category === 'all' ? '' : category;
        const result = await getPayments(page, limit, search, categoryParam, '', '');

        if (result.success && result.payments) {
          setPayments(result.payments as Payment[]);
          if (result.pagination) {
            setTotalPages(result.pagination.totalPages);
            setTotalCount(result.pagination.total);
            setCurrentPage(result.pagination.page);
          }
        }
      } catch (error) {
        console.error('Error fetching payments:', error);
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  // Initial load
  useEffect(() => {
    fetchStats();
    fetchPayments(1, '', 'all');
  }, [fetchStats, fetchPayments]);

  // Handle real-time search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchPayments(1, searchQuery, categoryFilter);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, categoryFilter, fetchPayments]);

  // Handle page change
  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= totalPages) {
        fetchPayments(newPage, searchQuery, categoryFilter);
      }
    },
    [totalPages, searchQuery, categoryFilter, fetchPayments]
  );

  const handleDelete = async () => {
    if (!paymentToDelete) return;

    try {
      const result = await deletePayment(paymentToDelete);
      if (result.success) {
        toast.success('Payment deleted successfully');
        fetchPayments(currentPage, searchQuery, categoryFilter);
        fetchStats();
      } else {
        toast.error(result.error || 'Failed to delete payment');
      }
    } catch (error) {
      console.error('Error deleting payment:', error);
      toast.error('Failed to delete payment');
    } finally {
      setDeleteDialogOpen(false);
      setPaymentToDelete(null);
    }
  };

  const getPaymentTypeIcon = (type: string) => {
    switch (type) {
      case 'Cash':
        return <Wallet className="h-4 w-4" />;
      case 'UPI':
        return <DollarSign className="h-4 w-4" />;
      case 'NetBanking':
        return <CreditCard className="h-4 w-4" />;
      case 'Cheque':
        return <Banknote className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getPaymentIdentifier = (payment: Payment) => {
    switch (payment.paymentType) {
      case 'UPI':
        return payment.transactionId_UPI;
      case 'NetBanking':
        return payment.utrNumber;
      case 'Cheque':
        return payment.chequeNumber;
      default:
        return 'N/A';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payment Collection</h1>
          <p className="text-muted-foreground">Track all inward and outward payments</p>
        </div>
      </div>

      {/* Instructions */}
      <PaymentInstructions />

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Collections</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.total.amount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{stats.total.count} payments</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inward Payments</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.inward.amount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{stats.inward.count} transactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outward Payments</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.outward.amount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{stats.outward.count} transactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.monthly.amount.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">{stats.monthly.count} payments</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payment Type Breakdown */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>Payment Methods Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Wallet className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium">Cash</p>
                  <p className="text-lg font-bold">₹{stats.byType.cash.amount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{stats.byType.cash.count} txns</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <DollarSign className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium">UPI</p>
                  <p className="text-lg font-bold">₹{stats.byType.upi.amount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{stats.byType.upi.count} txns</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <CreditCard className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium">Net Banking</p>
                  <p className="text-lg font-bold">₹{stats.byType.netBanking.amount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.byType.netBanking.count} txns
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Banknote className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-medium">Cheque</p>
                  <p className="text-lg font-bold">₹{stats.byType.cheque.amount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{stats.byType.cheque.count} txns</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>All recorded payments with search and filter options</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by customer, reference, notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Inward">Inward</SelectItem>
                <SelectItem value="Outward">Outward</SelectItem>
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
              {payments.length === 0 ? (
                <div className="text-center py-12">
                  <DollarSign className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No payments found</h3>
                  <p className="text-muted-foreground">
                    {searchQuery
                      ? 'Try adjusting your search criteria'
                      : 'Start by recording a payment from inward or outward entries'}
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="block md:hidden space-y-4">
                    {payments.map((payment) => (
                      <Card key={payment.id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-semibold text-sm">{payment.transactionRef}</p>
                              <p className="text-sm text-muted-foreground">
                                {payment.customerName}
                              </p>
                            </div>
                            <Badge
                              variant={payment.category === 'Inward' ? 'default' : 'secondary'}
                            >
                              {payment.category}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <p className="text-muted-foreground">Payment Type</p>
                              <div className="flex items-center gap-1 font-medium">
                                {getPaymentTypeIcon(payment.paymentType)}
                                {payment.paymentType}
                              </div>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Amount</p>
                              <p className="font-bold text-green-600">
                                ₹{payment.amount.toFixed(2)}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Date</p>
                              <p className="font-medium">
                                {format(new Date(payment.paymentDate), 'MMM dd, yyyy')}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Identifier</p>
                              <p className="font-medium text-xs truncate">
                                {getPaymentIdentifier(payment)}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="flex-1"
                              onClick={() => {
                                setPaymentToDelete(payment.id);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Desktop table */}
                  <div className="hidden md:block rounded-md border overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Reference</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Payment Type</TableHead>
                          <TableHead>Identifier</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Created By</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {payments.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell className="font-medium">{payment.transactionRef}</TableCell>
                            <TableCell>{payment.customerName}</TableCell>
                            <TableCell>
                              <Badge
                                variant={payment.category === 'Inward' ? 'default' : 'secondary'}
                              >
                                {payment.category}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getPaymentTypeIcon(payment.paymentType)}
                                {payment.paymentType}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[150px] truncate">
                              {getPaymentIdentifier(payment)}
                            </TableCell>
                            <TableCell className="font-bold text-green-600">
                              ₹{payment.amount.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              {format(new Date(payment.paymentDate), 'MMM dd, yyyy')}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {payment.createdByName}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setPaymentToDelete(payment.id);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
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
                      {Math.min(currentPage * limit, totalCount)} of {totalCount} payments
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the payment record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
