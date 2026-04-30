import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface LoadingOverlayProps {
  message?: string;
  isError?: boolean;
  errorMessage?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message = 'Storing Order Details...',
  isError = false,
  errorMessage = 'Failed to save order. Please try again.',
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <Card className="bg-white max-w-md w-full mx-4 shadow-2xl relative">
        <CardContent className="p-6 text-center">
          {isError ? (
            <>
              <div className="text-red-600 text-5xl mb-4">❌</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Error</h3>
              <p className="text-gray-600 mb-4">{errorMessage}</p>
            </>
          ) : (
            <>
              <div className="flex justify-center mb-4">
                <svg className="animate-spin h-12 w-12 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Processing</h3>
              <p className="text-gray-600 mb-4">{message}</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};