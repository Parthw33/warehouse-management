'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getWageBillById } from '@/app/actions/wageBillActions';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { WageBillReceipt } from '@/components/wage-bill/WageBillReceipt';

export default function WageBillReceiptPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [wageBill, setWageBill] = useState<any>(null);
  const [warehouse, setWarehouse] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load wage bill
      const billResult = await getWageBillById(params.id as string);
      if (!billResult.success || !billResult.wageBill) {
        toast.error('Failed to load wage bill');
        router.push('/dashboard/wage-bills');
        return;
      }

      // Check if approved
      if (billResult.wageBill.status !== 'approved') {
        toast.error('Receipt is only available for approved wage bills');
        router.push('/dashboard/wage-bills');
        return;
      }

      setWageBill(billResult.wageBill);

      // Load warehouse details
      const warehouseResult = await getActiveWarehouse();
      if (warehouseResult.success && warehouseResult.warehouse) {
        setWarehouse(warehouseResult.warehouse);
      }
    } catch (error) {
      toast.error('Failed to load data');
      router.push('/dashboard/wage-bills');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!wageBill) {
    return null;
  }

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Wage Bill Receipt</h1>
          <p className="text-muted-foreground">{wageBill.billNumber}</p>
        </div>
      </div>

      {/* Receipt */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-center">
            <WageBillReceipt
              billNumber={wageBill.billNumber}
              requestedByName={wageBill.requestedByName}
              periodFrom={wageBill.periodFrom}
              periodTo={wageBill.periodTo}
              requestDate={wageBill.requestDate}
              approvedByName={wageBill.approvedByName}
              approvalDate={wageBill.approvalDate}
              warehouseName={warehouse?.name}
              warehouseLocation={warehouse?.location}
              warehouseGstin={warehouse?.gstin}
              warehouseContact={warehouse?.contactNumber}
              items={wageBill.items || []}
              totalLabors={wageBill.totalLabors}
              totalBoxes={wageBill.totalBoxes}
              totalWages={wageBill.totalWages}
              notes={wageBill.notes}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}




