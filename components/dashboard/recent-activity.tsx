'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import English from '../../app/utils/language/English';
import Hindi from '../../app/utils/language/Hindi';

const activities = [
  {
    id: 1,
    user: 'John Doe',
    action: 'Added new product',
    item: 'iPhone 15 Pro',
    time: '2 minutes ago',
    type: 'add',
  },
  {
    id: 2,
    user: 'Sarah Wilson',
    action: 'Updated stock quantity',
    item: 'Samsung Galaxy S24',
    time: '15 minutes ago',
    type: 'update',
  },
  {
    id: 3,
    user: 'Mike Johnson',
    action: 'Created purchase order',
    item: 'PO-2024-001',
    time: '1 hour ago',
    type: 'order',
  },
  {
    id: 4,
    user: 'Emily Davis',
    action: 'Shipped order',
    item: 'SO-2024-157',
    time: '2 hours ago',
    type: 'shipped',
  },
  {
    id: 5,
    user: 'David Brown',
    action: 'Low stock alert',
    item: 'MacBook Pro 14"',
    time: '3 hours ago',
    type: 'alert',
  },
];

// Make sure these keys exist in your English and Hindi translation files
const actionKeyMap: Record<string, string> = {
  'Added new product': 'addedNewProduct',
  'Updated stock quantity': 'updatedStockQuantity',
  'Created purchase order': 'createdPurchaseOrder',
  'Shipped order': 'shippedOrder',
  'Low stock alert': 'lowStockAlert',
};

const typeKeyMap: Record<string, string> = {
  add: 'addType',
  update: 'updateType',
  order: 'orderType',
  shipped: 'shippedType',
  alert: 'alertType',
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'add':
      return 'bg-green-100 text-green-800';
    case 'update':
      return 'bg-blue-100 text-blue-800';
    case 'order':
      return 'bg-purple-100 text-purple-800';
    case 'shipped':
      return 'bg-orange-100 text-orange-800';
    case 'alert':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export function RecentActivity() {
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations = preferredLanguage === 'hi' ? Hindi : English;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{translations?.recentActivity}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">
                  {activity.user
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{activity.user}</p>
                <p className="text-sm text-gray-500">
                  {/* Safe access with fallback */}
                  {(translations as Record<string, string>)[actionKeyMap[activity.action]] ||
                    activity.action}{' '}
                  <span className="font-medium">{activity.item}</span>
                </p>
              </div>
              <div className="flex flex-col items-end space-y-1">
                <Badge variant="secondary" className={getActivityColor(activity.type)}>
                  {/* Safe access with fallback */}
                  {(translations as Record<string, string>)[actionKeyMap[activity.action]] ||
                    activity.action}{' '}
                </Badge>
                <span className="text-xs text-gray-500">
                  {/* Safe access with fallback */}
                  {translations?.timeAgo?.replace('{time}', activity.time) || activity.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
