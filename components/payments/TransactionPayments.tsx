'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Plus, Wallet, CreditCard, Banknote, Calendar, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { getPaymentsByTransaction } from '@/app/actions/paymentActions';
import { PaymentDialog } from '@/components/payments/PaymentDialog';
import { Skeleton } from '@/components/ui/skeleton';

interface Payment {
  id: string;
  paymentType: string;
  paymentDate: Date;
  amount: number;
  notes?: string;
  transactionId_UPI?: string;
  utrNumber?: string;
  chequeNumber?: string;
  createdByName: string;
}

interface TransactionPaymentsProps {
  transactionType: 'inward' | 'outward';
  transactionId: string;
  transactionRef: string;
  transactionDate: Date;
  customerName: string;
  transactionAmount?: number;
}

export function TransactionPayments({
  transactionType,
  transactionId,
  transactionRef,
  transactionDate,
  customerName,
  transactionAmount,
}: TransactionPaymentsProps) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalPaid, setTotalPaid] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getPaymentsByTransaction(transactionType, transactionId);
      if (result.success && result.payments) {
        setPayments(result.payments as Payment[]);
        setTotalPaid(result.totalPaid || 0);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  }, [transactionType, transactionId]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleDialogSuccess = () => {
    fetchPayments();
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

  const balance = transactionAmount ? transactionAmount - totalPaid : undefined;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-lg">Payment Collection</CardTitle>
          <Button onClick={() => setDialogOpen(true)} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            Add Payment
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <>
              {/* Payment Summary */}
              <div className="grid gap-4 md:grid-cols-3 mb-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-muted-foreground mb-1">Total Paid</p>
                  <p className="text-2xl font-bold text-green-600">₹{totalPaid.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{payments.length} payments</p>
                </div>
                {transactionAmount !== undefined && (
                  <>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm text-muted-foreground mb-1">Transaction Amount</p>
                      <p className="text-2xl font-bold">₹{transactionAmount.toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm text-muted-foreground mb-1">Balance</p>
                      <p
                        className={`text-2xl font-bold ${
                          balance && balance > 0 ? 'text-orange-600' : 'text-gray-600'
                        }`}
                      >
                        ₹{balance ? balance.toFixed(2) : '0.00'}
                      </p>
                      {balance && balance > 0 && (
                        <Badge variant="outline" className="text-xs mt-1">
                          Pending
                        </Badge>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Payment List */}
              {payments.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <DollarSign className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">No payments recorded yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Click "Add Payment" to record a payment
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <h4 className="text-sm font-medium mb-2">Payment History</h4>
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-start justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          {getPaymentTypeIcon(payment.paymentType)}
                          <span className="font-medium text-sm">{payment.paymentType}</span>
                          <Badge variant="outline" className="text-xs">
                            {getPaymentIdentifier(payment)}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(payment.paymentDate), 'MMM dd, yyyy')}
                          </div>
                          <div className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {payment.createdByName}
                          </div>
                        </div>
                        {payment.notes && (
                          <p className="text-xs text-muted-foreground italic">{payment.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          ₹{payment.amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <PaymentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={handleDialogSuccess}
        transactionType={transactionType === 'inward' ? 'Inward' : 'Outward'}
        transactionId={transactionId}
        transactionRef={transactionRef}
        transactionDate={transactionDate}
        customerName={customerName}
        transactionAmount={transactionAmount}
        mode="create"
      />
    </>
  );
}

