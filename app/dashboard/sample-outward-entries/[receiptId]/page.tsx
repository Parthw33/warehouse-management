'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getSampleOutwardReceiptById } from '@/app/actions/dashboardActions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Copy,
  Printer,
  Calendar,
  MapPin,
  Truck,
  Phone,
  User,
  Package,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface SampleOutwardItem {
  id: string;
  srNo: number;
  invoiceId: string;
  marking: string;
  boxes: number;
  sampleQty: number;
  totalSampleWeight: number;
}

interface SampleOutwardReceipt {
  id: string;
  date: Date;
  receiptNo: string;
  traderName: string;
  address: string;
  to?: string;
  destination?: string;
  vehicleNo: string;
  poc?: string | null;
  mobileNumber?: string | null;
  note?: string | null;
  items: SampleOutwardItem[];
  createdAt: Date;
}

export default function SampleOutwardDetailPage() {
  const router = useRouter();
  const params = useParams();
  const receiptId = params.receiptId as string;

  const [receipt, setReceipt] = useState<SampleOutwardReceipt | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReceipt = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getSampleOutwardReceiptById(receiptId);
      if (result.success && result.receipt) {
        setReceipt(result.receipt as unknown as SampleOutwardReceipt);
      }
    } catch (error) {
      console.error('Error fetching receipt:', error);
    } finally {
      setLoading(false);
    }
  }, [receiptId]);

  useEffect(() => {
    fetchReceipt();
  }, [fetchReceipt]);

  const handleCopy = () => {
    navigator.clipboard.writeText(receipt?.receiptNo || '');
    toast.success('Receipt number copied to clipboard');
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-semibold">Receipt not found</h3>
            <p className="text-muted-foreground">The receipt you're looking for doesn't exist.</p>
            <Button onClick={() => router.push('/dashboard/sample-outward-entries')} className="mt-4">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalWeight = receipt.items.reduce((sum, item) => sum + item.totalSampleWeight, 0);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between no-print">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/dashboard/sample-outward-entries')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Receipt: {receipt.receiptNo}</h1>
            <p className="text-muted-foreground">
              Created on {format(new Date(receipt.createdAt), 'MMMM dd, yyyy h:mm a')}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCopy}>
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Trader Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Trader Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{receipt.traderName}</p>
            </div>
            {receipt.mobileNumber && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Mobile</p>
                  <p className="font-medium">{receipt.mobileNumber}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{receipt.address}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Destination</p>
              <p className="font-medium">{receipt.to}</p>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Vehicle Number</p>
                <p className="font-medium">{receipt.vehicleNo}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Receipt Date</p>
                <p className="font-medium">{format(new Date(receipt.date), 'MMMM dd, yyyy')}</p>
              </div>
            </div>
            {receipt.poc && (
              <div>
                <p className="text-sm text-muted-foreground">Point of Contact</p>
                <p className="font-medium">{receipt.poc}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Items</p>
              <p className="text-2xl font-bold">{receipt.items.length} types</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Boxes</p>
              <p className="text-2xl font-bold">
                {receipt.items.reduce((sum, item) => sum + item.boxes, 0)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Sample Quantity</p>
              <p className="text-2xl font-bold">
                {receipt.items.reduce((sum, item) => sum + item.sampleQty, 0).toFixed(2)} kg
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Weight</p>
              <p className="text-2xl font-bold text-blue-600">{totalWeight.toFixed(2)} kg</p>
            </div>
            {receipt.note && (
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-2">Note</p>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-sm text-yellow-900">{receipt.note}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Items Table */}
      <Card>
        <CardHeader>
          <CardTitle>Items Details</CardTitle>
          <p className="text-sm text-muted-foreground">List of all items in this receipt</p>
        </CardHeader>
        <CardContent>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-md border overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                    Sr. No
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                    Invoice ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                    Marking
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase">
                    Boxes
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-600 uppercase">
                    Sample Qty (kg)
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-600 uppercase">
                    Total Weight (kg)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {receipt.items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{item.srNo}</td>
                    <td className="px-4 py-3 text-sm font-medium">{item.invoiceId}</td>
                    <td className="px-4 py-3 text-sm font-medium">{item.marking}</td>
                    <td className="px-4 py-3 text-sm text-center font-medium text-blue-600">
                      {item.boxes}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">{item.sampleQty.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-blue-600">
                      {item.totalSampleWeight.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 border-t-2">
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-sm font-bold text-right">
                    TOTAL
                  </td>
                  <td className="px-4 py-3 text-sm text-center font-bold text-blue-600">
                    {receipt.items.reduce((sum, item) => sum + item.boxes, 0)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-bold">
                    {receipt.items.reduce((sum, item) => sum + item.sampleQty, 0).toFixed(2)} kg
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-bold text-blue-600 text-lg">
                    {totalWeight.toFixed(2)} kg
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {receipt.items.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge variant="outline" className="mb-2">
                          #{item.srNo}
                        </Badge>
                        <p className="font-semibold">{item.marking}</p>
                        <p className="text-sm text-muted-foreground">{item.invoiceId}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Boxes</p>
                        <p className="font-bold text-blue-600">{item.boxes}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Sample Qty</p>
                        <p className="font-medium">{item.sampleQty.toFixed(2)} kg</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-muted-foreground">Total Weight</p>
                        <p className="text-lg font-bold text-blue-600">
                          {item.totalSampleWeight.toFixed(2)} kg
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


