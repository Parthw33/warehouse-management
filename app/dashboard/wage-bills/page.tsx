'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Eye, Download, Loader2, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { getWageBills } from '@/app/actions/wageBillActions';

interface WageBill {
  id: string;
  billNumber: string;
  requestedByName: string;
  periodFrom: Date;
  periodTo: Date;
  totalLabors: number;
  totalBoxes: number;
  totalWages: number;
  status: string;
  requestDate: Date;
  approvedByName?: string;
  approvalDate?: Date;
  rejectedByName?: string;
  rejectionReason?: string;
}

export default function WageBillsPage() {
  const router = useRouter();
  const [wageBills, setWageBills] = useState<WageBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadWageBills();
  }, [statusFilter]);

  const loadWageBills = async () => {
    setLoading(true);
    try {
      const filters = statusFilter === 'all' ? undefined : { status: statusFilter };
      const result = await getWageBills(filters);

      if (result.success && result.wageBills) {
        setWageBills(result.wageBills as any);
      } else {
        toast.error('Failed to load wage bills');
      }
    } catch (error) {
      console.error('Error loading wage bills:', error);
      toast.error('Failed to load wage bills');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
            Pending
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredBills = wageBills;

  const stats = {
    total: wageBills.length,
    pending: wageBills.filter((b) => b.status === 'pending').length,
    approved: wageBills.filter((b) => b.status === 'approved').length,
    rejected: wageBills.filter((b) => b.status === 'rejected').length,
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Wage Bill Requests</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage your wage bill submissions
          </p>
        </div>
        <Button
          onClick={() => router.push('/dashboard/wage-bills/create')}
          className="w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          <span className="whitespace-nowrap">Create New Request</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Total Requests</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Approved</p>
            <p className="text-2xl font-bold text-green-700">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Rejected</p>
            <p className="text-2xl font-bold text-red-700">{stats.rejected}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle>All Requests</CardTitle>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          )}

          {!loading && filteredBills.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No wage bills found</p>
              <p className="text-sm mt-2">Create your first wage bill request to get started</p>
              <Button className="mt-4" onClick={() => router.push('/dashboard/wage-bills/create')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Wage Bill
              </Button>
            </div>
          )}

          {!loading && filteredBills.length > 0 && (
            <>
              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {filteredBills.map((bill) => (
                  <Card key={bill.id} className="border-2">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-lg">{bill.billNumber}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(bill.periodFrom), 'dd MMM')} -{' '}
                              {format(new Date(bill.periodTo), 'dd MMM yyyy')}
                            </p>
                          </div>
                          {getStatusBadge(bill.status)}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-blue-50 p-3 rounded-lg">
                            <p className="text-xs text-muted-foreground">Labors</p>
                            <p className="text-lg font-bold text-blue-700">{bill.totalLabors}</p>
                          </div>
                          <div className="bg-green-50 p-3 rounded-lg">
                            <p className="text-xs text-muted-foreground">Boxes</p>
                            <p className="text-lg font-bold text-green-700">{bill.totalBoxes}</p>
                          </div>
                        </div>

                        <div className="bg-purple-50 p-3 rounded-lg">
                          <p className="text-xs text-muted-foreground">Total Wages</p>
                          <p className="text-xl font-bold text-purple-700">
                            ₹{bill.totalWages.toFixed(2)}
                          </p>
                        </div>

                        <div className="text-xs text-muted-foreground">
                          Requested: {format(new Date(bill.requestDate), 'dd MMM yyyy')}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => router.push(`/dashboard/wage-bills/${bill.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          {bill.status === 'approved' && (
                            <Button
                              variant="default"
                              size="sm"
                              className="flex-1"
                              onClick={() =>
                                router.push(`/dashboard/wage-bills/${bill.id}/receipt`)
                              }
                            >
                              <Download className="h-4 w-4 mr-1" />
                              Receipt
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bill Number</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead className="text-center">Labors</TableHead>
                      <TableHead className="text-center">Boxes</TableHead>
                      <TableHead className="text-right">Total Wages</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead>Requested</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBills.map((bill) => (
                      <TableRow key={bill.id}>
                        <TableCell className="font-medium">{bill.billNumber}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{format(new Date(bill.periodFrom), 'dd MMM')}</div>
                            <div className="text-muted-foreground">
                              to {format(new Date(bill.periodTo), 'dd MMM yyyy')}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{bill.totalLabors}</TableCell>
                        <TableCell className="text-center">{bill.totalBoxes}</TableCell>
                        <TableCell className="text-right font-semibold text-green-700">
                          ₹{bill.totalWages.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-center">{getStatusBadge(bill.status)}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {format(new Date(bill.requestDate), 'dd MMM yyyy')}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => router.push(`/dashboard/wage-bills/${bill.id}`)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                            {bill.status === 'approved' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  router.push(`/dashboard/wage-bills/${bill.id}/receipt`)
                                }
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Receipt
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
