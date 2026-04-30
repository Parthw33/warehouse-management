'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Download, FileText, TrendingUp, TrendingDown, Package, DollarSign } from 'lucide-react';
import AccessDenied from '../access-denied';
import { useSession } from 'next-auth/react';
import { hasRouteAccess } from '@/lib/route-permissions';
import { PageLoader } from '@/components/ui/global-loader';

const inventoryValueData = [
  { month: 'Jan', value: 850000 },
  { month: 'Feb', value: 920000 },
  { month: 'Mar', value: 1100000 },
  { month: 'Apr', value: 980000 },
  { month: 'May', value: 1200000 },
  { month: 'Jun', value: 1350000 },
];

const categoryData = [
  { name: 'Electronics', value: 45, color: '#3B82F6' },
  { name: 'Computers', value: 30, color: '#10B981' },
  { name: 'Audio', value: 15, color: '#F59E0B' },
  { name: 'Accessories', value: 10, color: '#EF4444' },
];

const reorderReportData = [
  { product: 'iPhone 15 Pro Max', currentStock: 3, reorderPoint: 10, shortage: 7 },
  { product: 'Samsung Galaxy S24', currentStock: 1, reorderPoint: 8, shortage: 7 },
  { product: 'MacBook Air M3', currentStock: 2, reorderPoint: 5, shortage: 3 },
  { product: 'AirPods Pro 2nd Gen', currentStock: 4, reorderPoint: 15, shortage: 11 },
];

export default function ReportsPage() {
  const { data: session, status } = useSession();
  const userRole = session?.user?.role || 'viewer';

  if (status === 'loading') {
    return <PageLoader />;
  }
  
  // Check if user has access to reports page (admin, superAdmin, manager)
  if (!hasRouteAccess(userRole, '/dashboard/reports')) {
    return <AccessDenied restrictedPath="/dashboard/reports" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-500">Comprehensive inventory and business insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <Select defaultValue="30days">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="12months">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Inventory Value</p>
                <p className="text-2xl font-bold">$1.35M</p>
                <p className="text-sm text-green-600 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12.5% from last month
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Turnover Rate</p>
                <p className="text-2xl font-bold">4.2x</p>
                <p className="text-sm text-blue-600 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +0.3x from last month
                </p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <div className="h-4 w-4 bg-blue-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Dead Stock</p>
                <p className="text-2xl font-bold">$45K</p>
                <p className="text-sm text-red-600 flex items-center">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  -8.2% from last month
                </p>
              </div>
              <Package className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Order Fulfillment</p>
                <p className="text-2xl font-bold">98.5%</p>
                <p className="text-sm text-green-600 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +1.2% from last month
                </p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="h-4 w-4 bg-green-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Value Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Inventory Value Trend</CardTitle>
            <p className="text-sm text-gray-500">Monthly inventory valuation over time</p>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventoryValueData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#6B7280' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#6B7280' }}
                    tickFormatter={(value) => `$${value / 1000}K`}
                  />
                  <Tooltip
                    formatter={(value) => [`$${(value as number).toLocaleString()}`, 'Value']}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
            <p className="text-sm text-gray-500">Inventory breakdown by product category</p>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {categoryData.map((item) => (
                <div key={item.name} className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-sm text-gray-600">
                    {item.name}: {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reorder Report */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Reorder Report</CardTitle>
              <p className="text-sm text-gray-500">Items requiring immediate attention</p>
            </div>
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              Generate Full Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reorderReportData.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{item.product}</h4>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className="text-sm text-gray-500">
                      Current: <span className="font-medium text-red-600">{item.currentStock}</span>
                    </span>
                    <span className="text-sm text-gray-500">
                      Reorder Point: <span className="font-medium">{item.reorderPoint}</span>
                    </span>
                    <span className="text-sm text-gray-500">
                      Shortage:{' '}
                      <span className="font-medium text-red-600">{item.shortage} units</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <div className="text-sm font-medium text-red-600">Critical</div>
                    <div className="text-xs text-gray-500">Reorder Now</div>
                  </div>
                  <Button size="sm">Order</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
