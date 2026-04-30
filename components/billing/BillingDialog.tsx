'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { createBill } from '@/app/actions/billingActions';
import { toast } from 'sonner';
import { Loader2, Calculator, IndianRupee } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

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

interface BillingDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSuccess: (billNumber: string) => void;
  readonly outwardEntry: OutwardEntry;
  readonly inwardEntry?: InwardEntry;
}

export function BillingDialog({
  open,
  onOpenChange,
  onSuccess,
  outwardEntry,
  inwardEntry,
}: BillingDialogProps) {
  const [loading, setLoading] = useState(false);

  // Customer details
  const [customerName] = useState(outwardEntry.dealer.name);
  const [customerAddress, setCustomerAddress] = useState(outwardEntry.dealer.address || '');
  const [customerGST, setCustomerGST] = useState(outwardEntry.dealer.gst || '');
  const [customerMobile] = useState(outwardEntry.dealer.mobile);

  // Dates
  const inwardDate = inwardEntry?.inwardDate || new Date();
  const outwardDate = outwardEntry.outwardDate;
  const storageDays = Math.ceil(
    Math.abs(new Date(outwardDate).getTime() - new Date(inwardDate).getTime()) /
      (1000 * 60 * 60 * 24)
  );

  // Calculate default labor charges from labor assignments
  const inwardLaborTotal =
    inwardEntry?.laborAssignments?.reduce((sum, la) => sum + la.calculatedWage, 0) || 0;
  const outwardLaborTotal =
    outwardEntry.laborAssignments?.reduce((sum, la) => sum + la.calculatedWage, 0) || 0;

  // Charges
  const [rentPerDay, setRentPerDay] = useState('10');
  const [rentAmount, setRentAmount] = useState((storageDays * 10).toString());
  const [laborInward, setLaborInward] = useState(inwardLaborTotal.toString());
  const [laborOutward, setLaborOutward] = useState(outwardLaborTotal.toString());
  const [insurance, setInsurance] = useState('0');
  const [stationery, setStationery] = useState('0');
  const [other, setOther] = useState('0');
  const [notes, setNotes] = useState('');

  // GST
  const [gstType, setGstType] = useState<'intrastate' | 'interstate'>('intrastate');
  const [gstPercent, setGstPercent] = useState('18');

  // Calculations
  const taxableAmount =
    Number.parseFloat(rentAmount || '0') +
    Number.parseFloat(laborInward || '0') +
    Number.parseFloat(laborOutward || '0') +
    Number.parseFloat(insurance || '0') +
    Number.parseFloat(stationery || '0') +
    Number.parseFloat(other || '0');

  const gstAmount = (taxableAmount * Number.parseFloat(gstPercent || '0')) / 100;
  const totalAmount = taxableAmount + gstAmount;

  // Auto-calculate rent when storage days or rate changes
  useEffect(() => {
    const days = storageDays || 0;
    const rate = Number.parseFloat(rentPerDay || '0');
    setRentAmount((days * rate).toFixed(2));
  }, [storageDays, rentPerDay]);

  // Update labor charges when labor assignments change
  useEffect(() => {
    const inwardTotal =
      inwardEntry?.laborAssignments?.reduce((sum, la) => sum + la.calculatedWage, 0) || 0;
    const outwardTotal =
      outwardEntry.laborAssignments?.reduce((sum, la) => sum + la.calculatedWage, 0) || 0;

    setLaborInward(inwardTotal.toFixed(2));
    setLaborOutward(outwardTotal.toFixed(2));
  }, [inwardEntry, outwardEntry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (taxableAmount <= 0) {
      toast.error('Please enter at least one charge amount');
      return;
    }

    setLoading(true);

    try {
      const result = await createBill({
        transactionId: outwardEntry.id,
        transactionRef: outwardEntry.receiptNumber,
        customerName,
        customerAddress: customerAddress || undefined,
        customerGST: customerGST || undefined,
        customerMobile,
        inwardDate,
        outwardDate,
        rentAmount: Number.parseFloat(rentAmount || '0'),
        laborInward: Number.parseFloat(laborInward || '0'),
        laborOutward: Number.parseFloat(laborOutward || '0'),
        insurance: Number.parseFloat(insurance || '0'),
        stationery: Number.parseFloat(stationery || '0'),
        other: Number.parseFloat(other || '0'),
        gstType,
        gstPercent: Number.parseFloat(gstPercent || '0'),
        notes: notes || undefined,
      });

      if (result.success && result.bill) {
        toast.success('Bill generated successfully');
        onSuccess(result.bill.billNumber);
        onOpenChange(false);
      } else {
        toast.error(result.error || 'Failed to generate bill');
      }
    } catch (error) {
      console.error('Error generating bill:', error);
      toast.error('Failed to generate bill');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Generate Bill
          </DialogTitle>
          <DialogDescription>
            Create billing invoice for outward entry {outwardEntry.receiptNumber}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Transaction Info */}
          <Card>
            <CardContent className="pt-4">
              <h3 className="font-semibold mb-3 text-sm">Transaction Details</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Receipt No.</p>
                  <p className="font-medium">{outwardEntry.receiptNumber}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Customer</p>
                  <p className="font-medium">{customerName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Storage Days</p>
                  <p className="font-medium">{storageDays} days</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Total Weight</p>
                  <p className="font-medium">{outwardEntry.totalWeight} kg</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Details */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customerAddress">Customer Address</Label>
              <Textarea
                id="customerAddress"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Enter customer address"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerGST">Customer GST (Optional)</Label>
              <Input
                id="customerGST"
                value={customerGST}
                onChange={(e) => setCustomerGST(e.target.value)}
                placeholder="Enter GST number"
              />
            </div>
          </div>

          {/* Charges Section */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Charges Breakdown</h3>

            {/* Rent */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="rentPerDay">Rent per Day (₹)</Label>
                <Input
                  id="rentPerDay"
                  type="number"
                  step="0.01"
                  min="0"
                  value={rentPerDay}
                  onChange={(e) => setRentPerDay(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Storage Days</Label>
                <Input value={storageDays} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rentAmount">Total Rent (₹)</Label>
                <Input
                  id="rentAmount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={rentAmount}
                  onChange={(e) => setRentAmount(e.target.value)}
                />
              </div>
            </div>

            {/* Labor Charges */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="laborInward">Labor Charges (Inward) ₹</Label>
                <Input
                  id="laborInward"
                  type="number"
                  step="0.01"
                  min="0"
                  value={laborInward}
                  onChange={(e) => setLaborInward(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Auto-calculated: ₹{inwardLaborTotal.toFixed(2)}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="laborOutward">Labor Charges (Outward) ₹</Label>
                <Input
                  id="laborOutward"
                  type="number"
                  step="0.01"
                  min="0"
                  value={laborOutward}
                  onChange={(e) => setLaborOutward(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Auto-calculated: ₹{outwardLaborTotal.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Other Charges */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="insurance">Insurance (₹)</Label>
                <Input
                  id="insurance"
                  type="number"
                  step="0.01"
                  min="0"
                  value={insurance}
                  onChange={(e) => setInsurance(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stationery">Stationery (₹)</Label>
                <Input
                  id="stationery"
                  type="number"
                  step="0.01"
                  min="0"
                  value={stationery}
                  onChange={(e) => setStationery(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="other">Other Charges (₹)</Label>
                <Input
                  id="other"
                  type="number"
                  step="0.01"
                  min="0"
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* GST Section */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">GST Details</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="gstType">GST Type</Label>
                <Select
                  value={gstType}
                  onValueChange={(value: typeof gstType) => setGstType(value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="intrastate">Intrastate (CGST + SGST)</SelectItem>
                    <SelectItem value="interstate">Interstate (IGST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gstPercent">GST Percentage (%)</Label>
                <Input
                  id="gstPercent"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={gstPercent}
                  onChange={(e) => setGstPercent(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional notes..."
              rows={2}
            />
          </div>

          {/* Bill Summary */}
          <Card className="bg-gray-50">
            <CardContent className="pt-4">
              <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
                <IndianRupee className="h-4 w-4" />
                Bill Summary
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Taxable Amount:</span>
                  <span className="font-medium">₹{taxableAmount.toFixed(2)}</span>
                </div>
                {gstType === 'intrastate' ? (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        CGST ({(Number.parseFloat(gstPercent) / 2).toFixed(2)}%):
                      </span>
                      <span>₹{(gstAmount / 2).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        SGST ({(Number.parseFloat(gstPercent) / 2).toFixed(2)}%):
                      </span>
                      <span>₹{(gstAmount / 2).toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">IGST ({gstPercent}%):</span>
                    <span>₹{gstAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t font-bold text-lg">
                  <span>Total Amount:</span>
                  <span className="text-green-600">₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Bill
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
