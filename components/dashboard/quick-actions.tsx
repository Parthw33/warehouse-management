'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Package, ShoppingCart, TrendingUp, Scan, FileText } from 'lucide-react';
import { useSession } from 'next-auth/react';
import English from '../../app/utils/language/English';
import Hindi from '../../app/utils/language/Hindi';
import Marathi from '../../app/utils/language/Marathi';

const actions = [
  {
    icon: Plus,
    labelKey: 'addNewItem',
    descKey: 'addNewItemDesc',
    color: 'bg-blue-600 hover:bg-blue-700',
    href: '/inward',
  },
  {
    icon: Package,
    labelKey: 'receiveStock',
    descKey: 'receiveStockDesc',
    color: 'bg-green-600 hover:bg-green-700',
    href: '/dashboard/orders/inbound',
  },
  {
    icon: ShoppingCart,
    labelKey: 'createOrder',
    descKey: 'createOrderDesc',
    color: 'bg-purple-600 hover:bg-purple-700',
    href: '/dashboard/orders/purchase',
  },
  {
    icon: TrendingUp,
    labelKey: 'stockAdjustment',
    descKey: 'stockAdjustmentDesc',
    color: 'bg-orange-600 hover:bg-orange-700',
    href: '/dashboard/inventory/adjustments',
  },
  {
    icon: Scan,
    labelKey: 'barcodeScan',
    descKey: 'barcodeScanDesc',
    color: 'bg-teal-600 hover:bg-teal-700',
    href: '/dashboard/scan',
  },
  {
    icon: FileText,
    labelKey: 'generateReport',
    descKey: 'generateReportDesc',
    color: 'bg-indigo-600 hover:bg-indigo-700',
    href: '/dashboard/reports',
  },
];

export function QuickActions() {
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations: Record<string, string> = preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{translations?.quickActions}</CardTitle>
        <p className="text-sm text-gray-500">{translations?.commonTasks}</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => (
            <Button
              key={action.labelKey}
              variant="outline"
              className="h-auto p-4 flex flex-col items-center space-y-2 hover:shadow-md transition-all duration-200 border-gray-200"
              asChild
            >
              <a href={action.href}>
                <div className={`p-2 rounded-lg ${action.color} text-white`}>
                  <action.icon className="h-5 w-5" />
                </div>
                <div className="text-center">
                  <div className="font-medium text-sm">{translations[action.labelKey]}</div>
                  <div className="text-xs text-gray-500">{translations[action.descKey]}</div>
                </div>
              </a>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
