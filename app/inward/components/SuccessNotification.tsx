import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface SuccessNotificationProps {
  show: boolean;
  invoiceNumber: string | null;
  onClose: () => void;
}

export const SuccessNotification: React.FC<SuccessNotificationProps> = ({
  show,
  invoiceNumber,
  onClose,
}) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <Card className="bg-white max-w-md w-full mx-4 shadow-2xl relative">
        <CardContent className="p-6 text-center">
          <div className="text-green-600 text-5xl mb-4">🎉</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Order Submitted Successfully!</h3>
          <p className="text-gray-600 mb-4">Your invoice has been generated</p>
          <p className="text-sm text-gray-500 mb-4">
            Invoice Number: <span className="font-bold text-blue-600">{invoiceNumber}</span>
          </p>
          <Button onClick={onClose} className="w-full">
            Close
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};