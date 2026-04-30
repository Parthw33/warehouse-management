'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CheckCircle, XCircle, Eye, Loader2, FileText, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { getWageBills, getWageBillById, approveWageBill, rejectWageBill } from '@/app/actions/wageBillActions';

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
  notes?: string;
  items?: WageBillItem[];
}

interface WageBillItem {
  id: string;
  laborName: string;
  laborMobile: string;
  totalBoxes: number;
  perBoxRate: number;
  calculatedWage: number;
  workDates?: string;
  operationRefs?: string;
}

export default function ApprovalsPage() {
  const [wageBills, setWageBills] = useState<WageBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState<WageBill | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadPendingBills();
  }, []);

  const loadPendingBills = async () => {
    setLoading(true);
    try {
      const result = await getWageBills({ status: 'pending' });
      if (result.success && result.wageBills) {
        setWageBills(result.wageBills as any);
      } else {
        toast.error('Failed to load pending requests');
      }
    } catch (error) {
      toast.error('Failed to load pending requests');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (billId: string) => {
    try {
      const result = await getWageBillById(billId);
      if (result.success && result.wageBill) {
        setSelectedBill(result.wageBill as any);
        setDetailsOpen(true);
      } else {
        toast.error('Failed to load bill details');
      }
    } catch (error) {
      toast.error('Failed to load bill details');
    }
  };

  const handleApprove = async (billId: string) => {
    setProcessing(true);
    try {
      const result = await approveWageBill(billId);
      if (result.success) {
        toast.success(result.message || 'Wage bill approved successfully');
        setDetailsOpen(false);
        setSelectedBill(null);
        loadPendingBills();
      } else {
        toast.error(result.error || 'Failed to approve wage bill');
      }
    } catch (error) {
      toast.error('Failed to approve wage bill');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedBill || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setProcessing(true);
    try {
      const result = await rejectWageBill(selectedBill.id, rejectionReason.trim());
      if (result.success) {
        toast.success(result.message || 'Wage bill rejected');
        setRejectDialogOpen(false);
        setDetailsOpen(false);
        setSelectedBill(null);
        setRejectionReason('');
        loadPendingBills();
      } else {
        toast.error(result.error || 'Failed to reject wage bill');
      }
    } catch (error) {
      toast.error('Failed to reject wage bill');
    } finally {
      setProcessing(false);
    }
  };

  const pendingCount = wageBills.length;
  const totalPendingWages = wageBills.reduce((sum, b) => sum + b.totalWages, 0);

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Wage Bill Approvals</h1>
        <p className="text-muted-foreground">Review and approve wage bill requests</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card className="border-yellow-200 bg-yellow-50/50">
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Pending Requests</p>
            <p className="text-3xl font-bold text-yellow-700">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card className="border-purple-200 bg-purple-50/50">
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Total Pending Wages</p>
            <p className="text-3xl font-bold text-purple-700">₹{totalPendingWages.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Wage Bill Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : wageBills.length > 0 ? (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bill Number</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-center">Labors</TableHead>
                    <TableHead className="text-center">Boxes</TableHead>
                    <TableHead className="text-right">Total Wages</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {wageBills.map((bill) => (
                    <TableRow key={bill.id}>
                      <TableCell className="font-medium">{bill.billNumber}</TableCell>
                      <TableCell>{bill.requestedByName}</TableCell>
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
                      <TableCell>
                        {format(new Date(bill.requestDate), 'dd MMM yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(bill.id)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No pending approvals</p>
              <p className="text-sm mt-2">All wage bill requests have been processed</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Wage Bill Details</DialogTitle>
            <DialogDescription>
              Review the wage bill request before approving or rejecting
            </DialogDescription>
          </DialogHeader>

          {selectedBill && (
            <div className="space-y-6">
              {/* Bill Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Bill Number</p>
                  <p className="font-semibold">{selectedBill.billNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Requested By</p>
                  <p className="font-semibold">{selectedBill.requestedByName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Period</p>
                  <p className="font-semibold">
                    {format(new Date(selectedBill.periodFrom), 'dd MMM yyyy')} -{' '}
                    {format(new Date(selectedBill.periodTo), 'dd MMM yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Requested Date</p>
                  <p className="font-semibold">
                    {format(new Date(selectedBill.requestDate), 'dd MMM yyyy')}
                  </p>
                </div>
              </div>

              {/* Notes */}
              {selectedBill.notes && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Notes</p>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm">{selectedBill.notes}</p>
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="grid grid-cols-3 gap-4">
                <Card className="bg-blue-50">
                  <CardContent className="pt-4">
                    <p className="text-sm text-muted-foreground">Total Labors</p>
                    <p className="text-2xl font-bold text-blue-700">{selectedBill.totalLabors}</p>
                  </CardContent>
                </Card>
                <Card className="bg-green-50">
                  <CardContent className="pt-4">
                    <p className="text-sm text-muted-foreground">Total Boxes</p>
                    <p className="text-2xl font-bold text-green-700">{selectedBill.totalBoxes}</p>
                  </CardContent>
                </Card>
                <Card className="bg-purple-50">
                  <CardContent className="pt-4">
                    <p className="text-sm text-muted-foreground">Total Wages</p>
                    <p className="text-2xl font-bold text-purple-700">
                      ₹{selectedBill.totalWages.toFixed(2)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Labor Details */}
              {selectedBill.items && selectedBill.items.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Labor-wise Breakdown</h3>
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Labor Name</TableHead>
                          <TableHead>Mobile</TableHead>
                          <TableHead className="text-center">Boxes</TableHead>
                          <TableHead className="text-right">Rate/Box</TableHead>
                          <TableHead className="text-right">Total Wage</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedBill.items.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.laborName}</TableCell>
                            <TableCell>{item.laborMobile}</TableCell>
                            <TableCell className="text-center">{item.totalBoxes}</TableCell>
                            <TableCell className="text-right">₹{item.perBoxRate}</TableCell>
                            <TableCell className="text-right font-semibold text-green-700">
                              ₹{item.calculatedWage.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setDetailsOpen(false)}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setRejectDialogOpen(true);
                setDetailsOpen(false);
              }}
              disabled={processing}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Reject
            </Button>
            <Button
              onClick={() => selectedBill && handleApprove(selectedBill.id)}
              disabled={processing}
            >
              {processing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approve
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Wage Bill</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this wage bill request
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">This action will:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Mark the bill as rejected</li>
                  <li>Free up labor assignments for future bills</li>
                  <li>Notify the requesting manager</li>
                </ul>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Rejection Reason *</p>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter the reason for rejection..."
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false);
                setDetailsOpen(true);
                setRejectionReason('');
              }}
              disabled={processing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!rejectionReason.trim() || processing}
            >
              {processing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>
                  <XCircle className="mr-2 h-4 w-4" />
                  Confirm Rejection
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}




