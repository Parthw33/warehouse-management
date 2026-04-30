'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Warehouse } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { CapacityStatusIndicator } from './CapacityStatusIndicator';
import English from '../../app/utils/language/English';
import Hindi from '../../app/utils/language/Hindi';
import Marathi from '../../app/utils/language/Marathi';
import { useCapacityRefresh } from '../../app/dashboard/context/CapacityRefreshContext';
import { fetchCapacityReport } from '../../app/actions/capacityReportActions';

// TODO: Move this interface to /types/warehouse.ts
interface CapacityData {
  totalCapacity: number;
  filledCapacity: number;
  availableCapacity: number;
  percentFilled: number;
  alert: 'none' | 'warning' | 'full';
  estimatedCapacity: number;
  breakdown: Array<{
    warehouseId: string;
    warehouseName: string;
    floors: Array<{
      floor: string;
      chambers: Array<{
        chamber: string;
        total: number;
        filled: number;
        available: number;
        percentFilled: number;
        assignedLocations: Array<{
          itemId: string;
          row: string;
          column: string;
          assignedAt: Date | null;
        }>;
      }>;
    }>;
  }>;
  warehouses: Array<{
    id: string;
    name: string;
    location: string | null;
    capacity: number | null;
  }>;
}

export function WarehouseCapacity() {
  const { data: session } = useSession();
  const router = useRouter();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations = preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;
  const { subscribe } = useCapacityRefresh();
  
  const [capacityData, setCapacityData] = useState<CapacityData>({
    totalCapacity: 1000,
    filledCapacity: 750,
    availableCapacity: 250,
    percentFilled: 75,
    alert: 'warning',
    estimatedCapacity: 1000,
    breakdown: [],
    warehouses: []
  });
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribe(() => setRefreshTrigger((prev) => prev + 1));
    return unsubscribe;
  }, [subscribe]);

  useEffect(() => {
    const fetchCapacityData = async () => {
      try {
        setLoading(true);
        const result = await fetchCapacityReport();
        if (result && 'totalCapacity' in result) {
          setCapacityData(result);
        }
      } catch (err) {
        // Keep the default data if API fails
      } finally {
        setLoading(false);
      }
    };

    fetchCapacityData();
    // Refresh data every 5 minutes
    const interval = setInterval(fetchCapacityData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  const getAlertColor = (alert: string) => {
    switch (alert) {
      case 'full':
        return 'text-red-600';
      case 'warning':
        return 'text-yellow-600';
      default:
        return 'text-green-600';
    }
  };

  const getAlertText = (alert: string) => {
    switch (alert) {
      case 'full':
        return 'Full';
      case 'warning':
        return 'Warning';
      default:
        return 'Normal';
    }
  };

  const handleCardClick = () => {
    router.push('/dashboard/capacity-details');
  };

  return (
    <Card 
      className="hover:shadow-lg transition-shadow duration-300 cursor-pointer hover:bg-gray-50"
      onClick={handleCardClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">{translations.warehouseCapacity}</CardTitle>
        <div className="p-2 rounded-lg bg-blue-100">
          <Warehouse className="h-4 w-4 text-blue-600" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-2xl font-bold text-gray-900">Loading...</div>
        ) : (
          <CapacityStatusIndicator
            percentFilled={capacityData.percentFilled}
            filled={capacityData.filledCapacity}
            total={capacityData.totalCapacity}
            size="lg"
          />
        )}
        <p className="text-xs text-gray-500 mt-2">{translations.clickToViewDetails}</p>
      </CardContent>
    </Card>
  );
} 