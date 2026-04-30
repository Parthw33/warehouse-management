import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface CartItem {
  type: string;
  marking: string;
  quantity: number;
  weight: number;
  totalWeight: number;
  note: string;
}

interface ReviewOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  mobile: string;
  date: string;
  cart: CartItem[];
  onSubmit: () => void;
  onEdit: (idx: number) => void;
  translations: any;
  isSubmitting?: boolean;
}

export const ReviewOrderDialog: React.FC<ReviewOrderDialogProps> = ({
  open,
  onOpenChange,
  name,
  mobile,
  date,
  cart,
  onSubmit,
  onEdit,
  translations,
  isSubmitting = false,
}) => {
  const reviewCellClass = 'w-1/6 text-xs sm:text-sm px-1 py-1 sm:px-2 sm:py-2 break-words';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="default" onClick={() => onOpenChange(true)} disabled={cart.length === 0}>
          {translations?.reviewSubmit}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg w-full sm:max-w-xl rounded-xl p-0 bg-white max-h-[90vh] overflow-y-auto scrollbar-hide">
        <DialogHeader className="border-b px-4 pt-4 pb-2 sm:px-8 sm:pt-8 sm:pb-3">
          <DialogTitle className="text-base sm:text-lg font-bold text-gray-900">
            {translations?.reviewInwardOrder}
          </DialogTitle>
        </DialogHeader>
        <div className="px-4 py-3 sm:px-8 sm:py-6">
          <div className="bg-blue-50 rounded-lg w-full p-3 sm:p-5 mb-3">
            <div className="text-xs sm:text-sm text-gray-700 font-semibold break-words">
              <span className="font-bold">{translations?.name}:</span>{' '}
              <span className="font-medium text-gray-900">{name}</span>
            </div>
            <div className="text-xs sm:text-sm text-gray-700 font-semibold break-words">
              <span className="font-bold">{translations?.mobileNumber}:</span>{' '}
              <span className="font-medium text-gray-900">{mobile}</span>
            </div>
            <div className="text-xs sm:text-sm text-gray-700 font-semibold break-words">
              <span className="font-bold">{translations?.inwardDate}:</span>{' '}
              <span className="font-medium text-gray-900">{date}</span>
            </div>
          </div>
          <hr className="my-2 border-gray-200" />
          <div className="rounded-lg border mb-3 w-full overflow-x-auto">
            <Table className="w-full">
              <TableHeader className="bg-blue-50">
                <TableRow>
                  {[
                    translations?.type,
                    translations?.marking,
                    translations?.qty,
                    translations?.wtPerQty,
                    translations?.totalWt,
                    translations?.note,
                    '',
                  ].map((header) => (
                    <TableHead key={header} className={reviewCellClass}>
                      {header}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {cart.map((item, idx) => (
                  <TableRow key={idx} className="bg-white">
                    {[
                      item.type,
                      item.marking,
                      item.quantity,
                      `${item.weight} kg/Q`,
                      item.totalWeight,
                      item.note,
                    ].map((val, i) => (
                      <TableCell key={i} className={reviewCellClass}>
                        {val}
                      </TableCell>
                    ))}
                    <TableCell className={reviewCellClass}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          onOpenChange(false);
                          setTimeout(() => onEdit(idx), 300);
                        }}
                      >
                        {translations?.edit}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex justify-center gap-4 mt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={isSubmitting}
            >
              {translations?.cancel}
            </Button>
            <Button 
              type="button" 
              variant="default" 
              onClick={onSubmit} 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {translations?.submitting || 'Submitting...'}
                </>
              ) : (
                translations?.submit
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};