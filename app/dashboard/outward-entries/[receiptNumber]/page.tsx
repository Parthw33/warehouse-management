'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getOutwardEntryByReceiptNumber } from '@/app/actions/outwardActions';
import { OutwardReceipt } from '@/app/outward/components/OutwardReceipt';
import { OutwardBilling } from '@/components/billing/OutwardBilling';
import { TransactionPayments } from '@/components/payments/TransactionPayments';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Package } from 'lucide-react';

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

export default function OutwardEntryDetailPage() {
  const router = useRouter();
  const params = useParams();
  const receiptNumber = params.receiptNumber as string;

  const [outwardEntry, setOutwardEntry] = useState<OutwardEntry | null>(null);
  const [loading, setLoading] = useState(true);

  const loadEntry = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getOutwardEntryByReceiptNumber(receiptNumber);
      if (result.success && result.entry) {
        setOutwardEntry(result.entry as OutwardEntry);
      }
    } catch (error) {
      console.error('Error loading entry:', error);
    } finally {
      setLoading(false);
    }
  }, [receiptNumber]);

  useEffect(() => {
    loadEntry();
  }, [loadEntry]);

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!outwardEntry) {
    return (
      <div className="container mx-auto p-6">
        <div className="mb-6 no-print">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/dashboard/outward-entries')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-semibold">Receipt not found</h3>
            <p className="text-muted-foreground">The receipt you're looking for doesn't exist.</p>
            <Button onClick={() => router.push('/dashboard/outward-entries')} className="mt-4">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="mb-6 no-print">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push('/dashboard/outward-entries')}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </div>

      <OutwardReceipt receiptNumber={receiptNumber} />

      {/* Billing Section */}
      <div className="no-print">
        <OutwardBilling outwardEntry={outwardEntry} />
      </div>

      {/* Payment Collection Section */}
      <div className="no-print">
        <TransactionPayments
          transactionType="outward"
          transactionId={outwardEntry.id}
          transactionRef={outwardEntry.receiptNumber}
          transactionDate={outwardEntry.outwardDate}
          customerName={outwardEntry.partyName}
          transactionAmount={outwardEntry.totalWeight * 10}
        />
      </div>
    </div>
  );
}
