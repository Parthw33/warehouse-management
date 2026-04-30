'use client';

import { Package2 } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useEffect, useState } from 'react';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { usePageTitle } from '@/hooks/usePageTitle';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  // Update page title based on active warehouse - must be called first
  usePageTitle();
  
  const [activeWarehouse, setActiveWarehouse] = useState('');
  const [isLoadingWarehouse, setIsLoadingWarehouse] = useState(true);

  useEffect(() => {
    const fetchActiveWarehouse = async () => {
      try {
        setIsLoadingWarehouse(true);
        // Using server action instead of API call to avoid rendering old values in production
        const result = await getActiveWarehouse();
        if (result.success && result.warehouse) {
          setActiveWarehouse(result.warehouse.name);
        } else {
          setActiveWarehouse('');
        }
      } catch (error) {
        setActiveWarehouse('');
      } finally {
        setIsLoadingWarehouse(false);
      }
    };
    fetchActiveWarehouse();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <Package2 className="h-8 w-8 text-white" />
            </div>
            {isLoadingWarehouse ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <span className="text-2xl font-bold text-gray-900">
                {activeWarehouse || 'WarehousePro'}
              </span>
            )}
          </div>
        </div>

        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-4">{children}</CardHeader>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">© 2025 DataElegance LLP. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
