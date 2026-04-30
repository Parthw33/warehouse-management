'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Wallet, CreditCard, Banknote, CheckCircle2 } from 'lucide-react';

export function PaymentInstructions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>How to Use Payment Collection</CardTitle>
        <CardDescription>
          Quick guide to record and manage payments for inward and outward transactions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Payment Types */}
        <div>
          <h3 className="text-sm font-semibold mb-3">Supported Payment Types</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Wallet className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Cash</p>
                <p className="text-xs text-muted-foreground">No additional identifier required</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <DollarSign className="h-5 w-5 text-purple-600 mt-0.5" />
              <div>
                <p className="font-medium text-sm">UPI</p>
                <p className="text-xs text-muted-foreground">Requires: Transaction ID</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <CreditCard className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Net Banking</p>
                <p className="text-xs text-muted-foreground">Requires: UTR Number</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Banknote className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Cheque</p>
                <p className="text-xs text-muted-foreground">Requires: Cheque Number</p>
              </div>
            </div>
          </div>
        </div>

        {/* How to Add Payments */}
        <div>
          <h3 className="text-sm font-semibold mb-3">How to Add Payments</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                1
              </div>
              <div>
                <p className="text-sm font-medium">Navigate to Transaction</p>
                <p className="text-xs text-muted-foreground">
                  Go to Inward or Outward entry detail page from Dashboard
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                2
              </div>
              <div>
                <p className="text-sm font-medium">Click "Add Payment"</p>
                <p className="text-xs text-muted-foreground">
                  Find the Payment Collection card and click "Add Payment" button
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                3
              </div>
              <div>
                <p className="text-sm font-medium">Fill Payment Details</p>
                <p className="text-xs text-muted-foreground">
                  Select payment type, enter required identifier, amount, and date
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 text-blue-700 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                4
              </div>
              <div>
                <p className="text-sm font-medium">Save & Track</p>
                <p className="text-xs text-muted-foreground">
                  Payment is saved and appears in payment history for that transaction
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div>
          <h3 className="text-sm font-semibold mb-3">Key Features</h3>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
              <p className="text-xs">Link payments to Inward & Outward transactions</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
              <p className="text-xs">Track balance & pending amounts</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
              <p className="text-xs">Multiple payment types supported</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
              <p className="text-xs">Complete payment history</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
              <p className="text-xs">Real-time statistics & analytics</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
              <p className="text-xs">Admin/Accountant access control</p>
            </div>
          </div>
        </div>

        {/* Access Control */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex gap-2 mb-2">
            <Badge variant="outline" className="bg-white">Admin Only</Badge>
          </div>
          <p className="text-xs text-amber-900">
            <strong>Note:</strong> Only users with Admin or Accountant roles can add, update, or delete payments.
            Other users can view payment history but cannot modify records.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}


