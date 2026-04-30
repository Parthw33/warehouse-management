'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getInwardEntryByInvoice } from '@/app/actions/inwardActions';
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
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Package,
  User,
  Phone,
  Calendar,
  MapPin,
  Building2,
  FileText,
  Copy,
  Check,
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';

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
    createdAt: Date;
    inwardLocation: {
      floor: string;
      chamber: string;
      row: string;
      column: string;
    } | null;
  }>;
  warehouse: {
    id: string;
    name: string;
    location: string | null;
  } | null;
}

export default function InwardEntryDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const invoiceNumber = params.invoiceNumber as string;

  const [entry, setEntry] = useState<InwardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchEntry = async () => {
      if (!invoiceNumber) return;

      setLoading(true);
      try {
        const result = await getInwardEntryByInvoice(invoiceNumber);

        if (result.success && result.data) {
          setEntry(result.data);
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: result.error || 'Failed to fetch entry details',
          });
          router.push('/dashboard/inward-entries');
        }
      } catch (error) {
        console.error('Error fetching entry:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'An unexpected error occurred',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [invoiceNumber, router, toast]);

  const handleCopyInvoice = async () => {
    if (!entry?.invoiceNumber) return;

    try {
      await navigator.clipboard.writeText(entry.invoiceNumber);
      setCopied(true);
      toast({
        title: 'Copied!',
        description: 'Invoice number copied to clipboard',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error: unknown) {
      console.error('Failed to copy to clipboard:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to copy',
        description: 'Could not copy to clipboard',
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!entry) {
    return null;
  }

  const totalWeight = entry.items.reduce((sum, item) => sum + item.totalWeight, 0);
  const totalQuantity = entry.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Invoice: {entry.invoiceNumber}
            </h1>
            <Button variant="outline" size="sm" onClick={handleCopyInvoice} className="h-8">
              {copied ? (
                <>
                  <Check className="h-3 w-3 mr-1" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Created on {format(new Date(entry.createdAt), 'PPP p')}
          </p>
        </div>
      </div>

      {/* Customer & Warehouse Info */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Name</p>
                <p className="text-sm text-muted-foreground">{entry.customerName}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Mobile</p>
                <p className="text-sm text-muted-foreground">{entry.mobile}</p>
              </div>
            </div>
            <Separator />
            <div className="flex items-start gap-3">
              <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Inward Date</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(entry.inwardDate), 'PPP')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Warehouse & Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <Building2 className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Warehouse</p>
                <p className="text-sm text-muted-foreground">
                  {entry.warehouse ? entry.warehouse.name : 'Not assigned'}
                </p>
                {entry.warehouse?.location && (
                  <p className="text-xs text-muted-foreground mt-1">{entry.warehouse.location}</p>
                )}
              </div>
            </div>
            <Separator />
            <div className="flex items-start gap-3">
              <Package className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Total Items</p>
                <p className="text-sm text-muted-foreground">
                  {entry.items.length} types ({totalQuantity} units)
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex items-start gap-3">
              <FileText className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Total Weight</p>
                <p className="text-sm text-muted-foreground">{totalWeight.toFixed(2)} kg</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Items Table */}
      <Card>
        <CardHeader>
          <CardTitle>Items Details</CardTitle>
          <CardDescription>List of all items in this inward entry</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Mobile Cards */}
          <div className="block lg:hidden space-y-4">
            {entry.items.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{item.type}</p>
                      <Badge variant="outline" className="mt-1">
                        {item.marking}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Qty: {item.quantity}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.totalWeight.toFixed(2)} kg
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Weight/Unit</p>
                      <p className="font-medium">{item.weightPerUnit.toFixed(2)} kg</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Location</p>
                      {item.inwardLocation ? (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs">
                            {item.inwardLocation.floor}/{item.inwardLocation.chamber}/
                            {item.inwardLocation.row}
                            {item.inwardLocation.column}
                          </span>
                        </div>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          Not assigned
                        </Badge>
                      )}
                    </div>
                  </div>
                  {item.note && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground">Note:</p>
                      <p className="text-sm">{item.note}</p>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[100px]">Type</TableHead>
                  <TableHead className="min-w-[100px]">Marking</TableHead>
                  <TableHead className="text-right min-w-[80px]">Quantity</TableHead>
                  <TableHead className="text-right min-w-[100px]">Weight/Unit</TableHead>
                  <TableHead className="text-right min-w-[100px]">Total Weight</TableHead>
                  <TableHead className="min-w-[120px]">Location</TableHead>
                  <TableHead className="min-w-[120px]">Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entry.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.type}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.marking}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">{item.weightPerUnit.toFixed(2)} kg</TableCell>
                    <TableCell className="text-right">{item.totalWeight.toFixed(2)} kg</TableCell>
                    <TableCell>
                      {item.inwardLocation ? (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">
                            {item.inwardLocation.floor}/{item.inwardLocation.chamber}/
                            {item.inwardLocation.row}
                            {item.inwardLocation.column}
                          </span>
                        </div>
                      ) : (
                        <Badge variant="secondary">Not assigned</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.note ? (
                        <span className="text-sm text-muted-foreground">{item.note}</span>
                      ) : (
                        <span className="text-sm text-muted-foreground italic">No note</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Summary Row */}
          <div className="mt-4 flex justify-end">
            <div className="space-y-2 min-w-[300px]">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Items:</span>
                <span className="font-medium">{entry.items.length} types</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Quantity:</span>
                <span className="font-medium">{totalQuantity} units</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="font-medium">Total Weight:</span>
                <span className="text-lg font-bold">{totalWeight.toFixed(2)} kg</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-end gap-2">
        <Button variant="outline" onClick={() => router.back()} className="w-full sm:w-auto">
          Back to List
        </Button>
        <Button
          onClick={() =>
            router.push(`/dashboard/inventory/assign-location?invoice=${entry.invoiceNumber}`)
          }
          className="w-full sm:w-auto"
        >
          <MapPin className="mr-2 h-4 w-4" />
          Assign Location
        </Button>
      </div>
    </div>
  );
}
