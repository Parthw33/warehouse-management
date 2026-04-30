'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, TrendingUp, FileInput, FileOutput } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { WarehouseCapacity } from './warehouse-capacity';
import { getDashboardStats, type DashboardStats as Stats } from '@/app/actions/dashboardActions';

export function DashboardStats() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    const result = await getDashboardStats();
    if (result.success && result.stats) {
      setStats(result.stats);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={`skeleton-${i}`} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-24 bg-gray-200 rounded" />
            </CardContent>
          </Card>
        ))}
        <WarehouseCapacity />
      </div>
    );
  }

  const statCards = [
    {
      id: 'inward',
      title: 'Inward Entries',
      value: stats?.inward.total || 0,
      subtitle: `${stats?.inward.totalBoxes || 0} boxes • ${(stats?.inward.totalWeight || 0).toFixed(2)} kg`,
      change: `${stats?.inward.thisMonth || 0} this month`,
      icon: FileInput,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      route: '/dashboard/inward-entries',
    },
    {
      id: 'sample-inward',
      title: 'Sample Inward',
      value: stats?.sampleInward.total || 0,
      subtitle: `${stats?.sampleInward.totalItems || 0} items • ${(stats?.sampleInward.totalWeight || 0).toFixed(2)} kg`,
      change: `${stats?.sampleInward.thisMonth || 0} this month`,
      icon: Package,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      route: '/dashboard/sample-inward-entries',
    },
    {
      id: 'sample-outward',
      title: 'Sample Outward',
      value: stats?.sampleOutward.total || 0,
      subtitle: `${stats?.sampleOutward.totalItems || 0} items • ${(stats?.sampleOutward.totalWeight || 0).toFixed(2)} kg`,
      change: `${stats?.sampleOutward.thisMonth || 0} this month`,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      route: '/dashboard/sample-outward-entries',
    },
    {
      id: 'outward',
      title: 'Outward Entries',
      value: stats?.outward.total || 0,
      subtitle: `${stats?.outward.totalBoxes || 0} boxes • ${(stats?.outward.totalWeight || 0).toFixed(2)} kg`,
      change: `${stats?.outward.thisMonth || 0} this month`,
      icon: FileOutput,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      route: '/dashboard/outward-entries',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
      {statCards.map((stat) => (
        <Card
          key={stat.id}
          className="hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105"
          onClick={() => router.push(stat.route)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <div className={`p-1.5 sm:p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-3 w-3 sm:h-4 sm:w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{stat.value}</div>
            <p className="text-xs text-gray-600 mt-1">{stat.subtitle}</p>
            <p className="text-xs text-blue-600 mt-1">{stat.change}</p>
          </CardContent>
        </Card>
      ))}
      <WarehouseCapacity />
    </div>
  );
}
