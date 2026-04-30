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
import { createPayment, updatePayment } from '@/app/actions/paymentActions';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface Payment {
  id?: string;
  paymentType: 'Cash' | 'UPI' | 'NetBanking' | 'Cheque';
  paymentDate: Date;
  amount: number;
  notes?: string;
  transactionId_UPI?: string;
  utrNumber?: string;
  chequeNumber?: string;
}

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  transactionType: 'Inward' | 'Outward';
  transactionId: string;
  transactionRef: string;
  transactionDate: Date;
  customerName: string;
  transactionAmount?: number;
  existingPayment?: Payment | null;
  mode: 'create' | 'update';
}

export function PaymentDialog({
  open,
  onOpenChange,
  onSuccess,
  transactionType,
  transactionId,
  transactionRef,
  transactionDate,
  customerName,
  transactionAmount,
  existingPayment,
  mode,
}: PaymentDialogProps) {
  const [loading, setLoading] = useState(false);
  const [paymentType, setPaymentType] = useState<'Cash' | 'UPI' | 'NetBanking' | 'Cheque'>(
    existingPayment?.paymentType || 'Cash'
  );
  const [paymentDate, setPaymentDate] = useState(
    existingPayment?.paymentDate
      ? new Date(existingPayment.paymentDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  );
  const [amount, setAmount] = useState(existingPayment?.amount?.toString() || '');
  const [notes, setNotes] = useState(existingPayment?.notes || '');
  const [transactionIdUPI, setTransactionIdUPI] = useState(existingPayment?.transactionId_UPI || '');
  const [utrNumber, setUtrNumber] = useState(existingPayment?.utrNumber || '');
  const [chequeNumber, setChequeNumber] = useState(existingPayment?.chequeNumber || '');

  useEffect(() => {
    if (existingPayment) {
      setPaymentType(existingPayment.paymentType);
      setPaymentDate(
        new Date(existingPayment.paymentDate).toISOString().split('T')[0]
      );
      setAmount(existingPayment.amount.toString());
      setNotes(existingPayment.notes || '');
      setTransactionIdUPI(existingPayment.transactionId_UPI || '');
      setUtrNumber(existingPayment.utrNumber || '');
      setChequeNumber(existingPayment.chequeNumber || '');
    } else {
      resetForm();
    }
  }, [existingPayment, open]);

  const resetForm = () => {
    setPaymentType('Cash');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setAmount('');
    setNotes('');
    setTransactionIdUPI('');
    setUtrNumber('');
    setChequeNumber('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (paymentType === 'UPI' && !transactionIdUPI) {
      toast.error('Transaction ID is required for UPI payments');
      return;
    }

    if (paymentType === 'NetBanking' && !utrNumber) {
      toast.error('UTR Number is required for Net Banking payments');
      return;
    }

    if (paymentType === 'Cheque' && !chequeNumber) {
      toast.error('Cheque Number is required for Cheque payments');
      return;
    }

    setLoading(true);

    try {
      let result;

      if (mode === 'create') {
        result = await createPayment({
          category: transactionType,
          transactionId,
          transactionRef,
          transactionDate,
          customerName,
          transactionAmount,
          paymentType,
          paymentDate: new Date(paymentDate),
          amount: parseFloat(amount),
          notes: notes || undefined,
          transactionId_UPI: paymentType === 'UPI' ? transactionIdUPI : undefined,
          utrNumber: paymentType === 'NetBanking' ? utrNumber : undefined,
          chequeNumber: paymentType === 'Cheque' ? chequeNumber : undefined,
        });
      } else {
        if (!existingPayment?.id) {
          toast.error('Payment ID is missing');
          return;
        }

        result = await updatePayment({
          id: existingPayment.id,
          paymentType,
          paymentDate: new Date(paymentDate),
          amount: parseFloat(amount),
          notes: notes || undefined,
          transactionId_UPI: paymentType === 'UPI' ? transactionIdUPI : undefined,
          utrNumber: paymentType === 'NetBanking' ? utrNumber : undefined,
          chequeNumber: paymentType === 'Cheque' ? chequeNumber : undefined,
        });
      }

      if (result.success) {
        toast.success(`Payment ${mode === 'create' ? 'added' : 'updated'} successfully`);
        resetForm();
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(result.error || `Failed to ${mode} payment`);
      }
    } catch (error) {
      console.error(`Error ${mode}ing payment:`, error);
      toast.error(`Failed to ${mode} payment`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add Payment' : 'Update Payment'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? `Record a payment for ${transactionType} entry ${transactionRef}`
              : `Update payment details for ${transactionRef}`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Transaction Details */}
          <div className="bg-gray-50 rounded-lg p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Reference:</span>
              <span className="font-medium">{transactionRef}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Customer:</span>
              <span className="font-medium">{customerName}</span>
            </div>
            {transactionAmount && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Transaction Amount:</span>
                <span className="font-medium">₹{transactionAmount.toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Payment Type */}
          <div className="space-y-2">
            <Label htmlFor="paymentType" className="required">
              Payment Type
            </Label>
            <Select value={paymentType} onValueChange={(value: typeof paymentType) => setPaymentType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select payment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="UPI">UPI</SelectItem>
                <SelectItem value="NetBanking">Net Banking</SelectItem>
                <SelectItem value="Cheque">Cheque</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Payment Type Specific Fields */}
          {paymentType === 'UPI' && (
            <div className="space-y-2">
              <Label htmlFor="transactionIdUPI" className="required">
                Transaction ID
              </Label>
              <Input
                id="transactionIdUPI"
                value={transactionIdUPI}
                onChange={(e) => setTransactionIdUPI(e.target.value)}
                placeholder="Enter UPI transaction ID"
                required
              />
            </div>
          )}

          {paymentType === 'NetBanking' && (
            <div className="space-y-2">
              <Label htmlFor="utrNumber" className="required">
                UTR Number
              </Label>
              <Input
                id="utrNumber"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="Enter UTR number"
                required
              />
            </div>
          )}

          {paymentType === 'Cheque' && (
            <div className="space-y-2">
              <Label htmlFor="chequeNumber" className="required">
                Cheque Number
              </Label>
              <Input
                id="chequeNumber"
                value={chequeNumber}
                onChange={(e) => setChequeNumber(e.target.value)}
                placeholder="Enter cheque number"
                required
              />
            </div>
          )}

          {/* Payment Date */}
          <div className="space-y-2">
            <Label htmlFor="paymentDate" className="required">
              Payment Date
            </Label>
            <Input
              id="paymentDate"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
            />
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="required">
              Amount (₹)
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional notes..."
              rows={3}
            />
          </div>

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
              {mode === 'create' ? 'Add Payment' : 'Update Payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


