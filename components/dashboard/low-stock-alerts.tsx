'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Package, TrendingDown } from 'lucide-react';
import { useSession } from 'next-auth/react';
import English from '../../app/utils/language/English';
import Hindi from '../../app/utils/language/Hindi';

const lowStockItems = [
  {
    id: 1,
    name: 'iPhone 15 Pro Max',
    sku: 'IPH-15PM-256-BLK',
    currentStock: 3,
    reorderPoint: 10,
    category: 'Electronics',
    location: 'A1-B2',
    lastRestocked: '2024-01-15',
  },
  {
    id: 2,
    name: 'Samsung Galaxy S24 Ultra',
    sku: 'SAM-S24U-512-GRY',
    currentStock: 1,
    reorderPoint: 8,
    category: 'Electronics',
    location: 'A1-B3',
    lastRestocked: '2024-01-10',
  },
  {
    id: 3,
    name: 'MacBook Air M3',
    sku: 'MBA-M3-512-SLV',
    currentStock: 2,
    reorderPoint: 5,
    category: 'Computers',
    location: 'A2-C1',
    lastRestocked: '2024-01-08',
  },
  {
    id: 4,
    name: 'AirPods Pro 2nd Gen',
    sku: 'APP-2ND-GEN-WHT',
    currentStock: 4,
    reorderPoint: 15,
    category: 'Audio',
    location: 'A3-D2',
    lastRestocked: '2024-01-12',
  },
];

const getCriticalityLevel = (current: number, reorder: number, translations: any) => {
  const percentage = (current / reorder) * 100;
  if (percentage <= 20)
    return { level: translations?.critical, color: 'bg-red-100 text-red-800', icon: AlertTriangle };
  if (percentage <= 50)
    return { level: translations?.low, color: 'bg-orange-100 text-orange-800', icon: TrendingDown };
  return { level: translations?.moderate, color: 'bg-yellow-100 text-yellow-800', icon: Package };
};

export function LowStockAlerts() {
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations = preferredLanguage === 'hi' ? Hindi : English;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-lg font-semibold flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
            {translations?.lowStockAlerts}
          </CardTitle>
          <p className="text-sm text-gray-500">{translations?.itemsBelowReorder}</p>
        </div>
        <Badge variant="destructive" className="bg-red-100 text-red-800">
          {lowStockItems.length} {translations?.itemsLabel}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {lowStockItems.map((item) => {
            const criticality = getCriticalityLevel(item.currentStock, item.reorderPoint, translations);
            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-sm text-gray-900">{item.name}</h4>
                    <Badge variant="secondary" className={criticality.color}>
                      <criticality.icon className="h-3 w-3 mr-1" />
                      {criticality.level}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500">
                    {translations?.sku}: {item.sku} • {translations?.location}: {item.location}
                  </p>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className="text-xs">
                      <span className="font-medium text-red-600">{item.currentStock}</span>
                      <span className="text-gray-400"> / {item.reorderPoint} {translations?.units}</span>
                    </span>
                    <span className="text-xs text-gray-500">
                      {translations?.lastRestocked}: {item.lastRestocked}
                    </span>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="ml-3">
                  {translations?.reorder}
                </Button>
              </div>
            );
          })}
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Button variant="outline" className="w-full">
            {translations?.viewAllLowStock}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
