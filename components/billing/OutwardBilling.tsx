'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getBillsByTransaction, getInwardEntryWithLabor } from '@/app/actions/billingActions';
import { BillingDialog } from '@/components/billing/BillingDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { Receipt as ReceiptIcon, Plus, Eye, FileText, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface OutwardEntry {
  id: string;
  receiptNumber: string;
  outwardDate: Date;
  partyName: string;
  dealer: {
    name: string;
    mobile: string;
    address?: string;
    gst?: string;
  };
  totalBoxes: number;
  totalWeight: number;
  laborAssignments?: Array<{
    calculatedWage: number;
  }>;
}

interface InwardEntry {
  id?: string;
  inwardDate: Date;
  totalBoxes?: number;
  totalWeight?: number;
  laborAssignments?: Array<{
    calculatedWage: number;
  }>;
}

interface Bill {
  id: string;
  billNumber: string;
  billDate: Date;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: string;
}

interface OutwardBillingProps {
  readonly outwardEntry: OutwardEntry;
  readonly inwardEntry?: InwardEntry;
}

export function OutwardBilling({ outwardEntry, inwardEntry }: Readonly<OutwardBillingProps>) {
  const router = useRouter();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [fetchedInwardEntry, setFetchedInwardEntry] = useState<InwardEntry | undefined>(
    inwardEntry
  );
  const [outwardEntryWithLabor, setOutwardEntryWithLabor] = useState<OutwardEntry>(outwardEntry);
  const [loadingInward, setLoadingInward] = useState(false);

  const fetchBills = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getBillsByTransaction(outwardEntry.id);
      if (result.success && result.bills) {
        setBills(result.bills as Bill[]);
      }
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  }, [outwardEntry.id]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  const handleOpenDialog = async () => {
    // Fetch inward entry with labor assignments when opening dialog
    setLoadingInward(true);
    try {
      const result = await getInwardEntryWithLabor(outwardEntry.id);

      if (result.success && result.inwardEntry) {
        // Update the inward entry
        setFetchedInwardEntry(result.inwardEntry as InwardEntry);

        // Update outward entry with the labor assignments from direct query
        setOutwardEntryWithLabor({
          ...outwardEntry,
          laborAssignments: result.outwardLaborAssignments || [],
        });
      } else {
        toast.error('Could not fetch labor details');
      }
    } catch (error) {
      console.error('Error fetching labor data:', error);
      toast.error('Failed to load labor details');
    } finally {
      setLoadingInward(false);
      setDialogOpen(true);
    }
  };

  const handleDialogSuccess = (billNumber: string) => {
    fetchBills();
    router.push(`/billing/${billNumber}`);
  };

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
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <ReceiptIcon className="h-5 w-5" />
            Billing & Invoices
          </CardTitle>
          <Button onClick={handleOpenDialog} size="sm" disabled={loadingInward}>
            <Plus className="h-4 w-4 mr-1" />
            {loadingInward ? 'Loading...' : 'Generate Bill'}
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <>
              {bills.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <FileText className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No bills generated yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Click "Generate Bill" to create an invoice
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium mb-2">Generated Bills</h4>
                  {bills.map((bill) => (
                    <div
                      key={bill.id}
                      className="flex items-start justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => router.push(`/billing/${bill.billNumber}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          router.push(`/billing/${bill.billNumber}`);
                        }
                      }}
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <ReceiptIcon className="h-4 w-4" />
                          <span className="font-medium text-sm">{bill.billNumber}</span>
                          {getStatusBadge(bill.paymentStatus)}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(bill.billDate), 'MMM dd, yyyy')}
                          </div>
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3" />
                            Balance: ₹{bill.balanceAmount.toFixed(2)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">₹{bill.totalAmount.toFixed(2)}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/billing/${bill.billNumber}`);
                          }}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <BillingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={handleDialogSuccess}
        outwardEntry={outwardEntryWithLabor}
        inwardEntry={fetchedInwardEntry}
      />
    </>
  );
}
