import React, { forwardRef } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Printer, Plus, Search } from 'lucide-react';

interface CartItem {
  type: string;
  marking: string;
  quantity: number;
  weight: number;
  totalWeight: number;
  note: string;
}

interface OrderDetailsProps {
  invoiceNumber: string | null;
  cart: CartItem[];
  translations: any;
  onNewInward?: () => void;
  onPrintInvoice?: () => void;
}

export const OrderDetails = forwardRef<HTMLDivElement, OrderDetailsProps>(({
    invoiceNumber,
    cart,
    translations,
    onNewInward,
    onPrintInvoice,
  },
  ref
) => {
  if (!invoiceNumber) return null;

  return (
    <Card className="mt-4" ref={ref}>
      <CardHeader className="bg-gradient-to-r from-slate-100 to-slate-50 border-b-2 border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <CardTitle className="text-slate-800 text-lg font-bold">
            {translations?.orderDetails || 'Order Details'}
          </CardTitle>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {onNewInward && (
              <Button 
                variant="outline" 
                size="sm"
                className="h-9 flex-1 sm:flex-none px-3 sm:px-4 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                onClick={onNewInward}
              >
                <Plus className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="whitespace-nowrap">{translations?.newInwardEntry || 'New Inward Entry'}</span>
              </Button>
            )}
            {onPrintInvoice && (
              <Button 
                variant="outline" 
                size="sm"
                className="h-9 flex-1 sm:flex-none px-3 sm:px-4 hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-all duration-200"
                onClick={onPrintInvoice}
              >
                <Printer className="h-4 w-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="whitespace-nowrap">{translations?.printInvoice || 'Print Invoice'}</span>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <p className="text-slate-700 mb-4 text-sm font-medium">
          {translations?.invoiceNumber || 'Invoice Number'}: <span className="font-bold text-blue-700">{invoiceNumber}</span>
        </p>
        
        {/* Desktop Table View */}
        <div className="hidden lg:block bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-slate-100 to-slate-50 border-b-2 border-slate-200">
                {[
                  translations?.type || 'Type',
                  translations?.marking || 'Marking',
                  translations?.qty || 'Quantity',
                  translations?.wtPerQty || 'Weight/Qty',
                  translations?.totalWt || 'Total Weight',
                  translations?.note || 'Note',
                ].map((header) => (
                  <TableHead key={header} className="font-semibold text-slate-700 py-4 px-6 text-sm">
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2 text-slate-500">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                        <Search className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-medium">
                        {translations?.noItemsFound || 'No items found'}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                cart.map((item, idx) => (
                  <TableRow
                    key={idx}
                    className="hover:bg-slate-50 transition-colors duration-150 border-b border-slate-100"
                  >
                    <TableCell className="py-4 px-6 font-medium text-slate-900">
                      {item.type}
                    </TableCell>
                    <TableCell className="py-4 px-6 text-slate-700">{item.marking}</TableCell>
                    <TableCell className="py-4 px-6 text-slate-700 font-medium">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="py-4 px-6 text-slate-700">{item.weight} kg/Q</TableCell>
                    <TableCell className="py-4 px-6 text-slate-700 font-medium">
                      {item.totalWeight} kg
                    </TableCell>
                    <TableCell className="py-4 px-6 text-slate-600 max-w-xs truncate">
                      {item.note}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Mobile Card View */}
        <div className="lg:hidden space-y-3">
          {cart.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                  <Search className="h-8 w-8" />
                </div>
                <p className="text-base font-medium">
                  {translations?.noItemsFound || 'No items found'}
                </p>
              </div>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                {/* Header with Type and Marking */}
                <div className="mb-3">
                  <h3 className="font-semibold text-slate-900 text-lg">{item.type}</h3>
                  <p className="text-slate-600 text-sm mt-1">{item.marking}</p>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-slate-50 rounded-md p-3">
                    <p className="text-slate-500 font-medium mb-1">
                      {translations?.qty || 'Quantity'}
                    </p>
                    <p className="text-slate-900 font-semibold text-lg">{item.quantity}</p>
                  </div>
                  <div className="bg-slate-50 rounded-md p-3">
                    <p className="text-slate-500 font-medium mb-1">
                      {translations?.wtPerQty || 'Weight/Qty'}
                    </p>
                    <p className="text-slate-900 font-semibold">{item.weight} kg/Q</p>
                  </div>
                  <div className="bg-blue-50 rounded-md p-3 col-span-2">
                    <p className="text-blue-600 font-medium mb-1">
                      {translations?.totalWt || 'Total Weight'}
                    </p>
                    <p className="text-blue-900 font-bold text-lg">{item.totalWeight} kg</p>
                  </div>
                </div>

                {/* Note */}
                {item.note && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-slate-500 font-medium text-xs mb-1">
                      {translations?.note || 'Note'}
                    </p>
                    <p className="text-slate-700 text-sm leading-relaxed">{item.note}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
});

OrderDetails.displayName = 'OrderDetails';