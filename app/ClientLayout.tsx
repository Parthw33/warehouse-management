"use client";
import { useEffect, useState } from 'react';
import { Toaster as HotToaster } from 'react-hot-toast';
import { SessionProvider } from 'next-auth/react';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { RouteProgress } from '@/components/ui/route-progress';

export default function ClientLayout({ children, interClassName }: { children: React.ReactNode, interClassName: string }) {
  const [activeWarehouse, setActiveWarehouse] = useState('');

  useEffect(() => {
    const fetchActiveWarehouse = async () => {
      try {
        // Use server action instead of API call to avoid rendering old values in production
        const result = await getActiveWarehouse();
        if (result.success && result.warehouse) {
          setActiveWarehouse(result.warehouse.name);
        } else {
          setActiveWarehouse('');
        }
      } catch {
        setActiveWarehouse('');
      }
    };
    fetchActiveWarehouse();
  }, []);

  // Removed document.title setting from here since usePageTitle hook handles it more comprehensively

  return (
    <SessionProvider>
      <RouteProgress />
      <HotToaster position="bottom-right" />
      {children}
    </SessionProvider>
  );
} 