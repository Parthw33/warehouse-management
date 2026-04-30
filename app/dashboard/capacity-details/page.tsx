'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Warehouse, Building2, MapPin, AlertTriangle, CheckCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { CapacityStatusIndicator } from '@/components/dashboard/CapacityStatusIndicator';
import English from '../../utils/language/English';
import Hindi from '../../utils/language/Hindi';
import Marathi from '../../utils/language/Marathi';
import { useCapacityRefresh } from '../context/CapacityRefreshContext';
import { fetchCapacityReport, type CapacityReportResponse, type TypeWiseAllocationResponse } from '@/app/actions/capacityReportActions';
import type { CapacityData } from '@/types/warehouse';


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function CapacityDetailsPage() {
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations = preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;
  
  const [capacityData, setCapacityData] = useState<CapacityReportResponse | null>(null);
  const [typeAllocationData, setTypeAllocationData] = useState<TypeWiseAllocationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('all');
  const { subscribe } = useCapacityRefresh();
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribe(() => setRefreshTrigger((prev) => prev + 1));
    return unsubscribe;
  }, [subscribe]);

  useEffect(() => {
    const fetchCapacityData = async () => {
      try {
        setLoading(true);
        
        // Fetch regular capacity data via server action
        const capacity = await fetchCapacityReport();
        setCapacityData(capacity as CapacityReportResponse);

        // Fetch type-wise allocation data via server action
        const allocation = await fetchCapacityReport({ type: 'allocation' });
        setTypeAllocationData(allocation as TypeWiseAllocationResponse);
      } catch (err) {
        // Error handling for capacity data fetch
      } finally {
        setLoading(false);
      }
    };

    fetchCapacityData();
  }, [refreshTrigger]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!capacityData) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">
          Failed to load capacity data
        </div>
      </div>
    );
  }

  const pieData = [
    { name: 'Filled', value: capacityData?.filledCapacity, color: '#ef4444' },
    { name: 'Available', value: capacityData?.availableCapacity, color: '#22c55e' }
  ];

  const getAlertIcon = (alert: string) => {
    switch (alert) {
      case 'full':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      default:
        return <CheckCircle className="h-5 w-5 text-green-600" />;
    }
  };

  const getAlertText = (alert: string) => {
    switch (alert) {
      case 'full':
        return 'Full Capacity';
      case 'warning':
        return 'Warning';
      default:
        return 'Normal';
    }
  };

  const filteredBreakdown = selectedWarehouse === 'all' 
    ? capacityData?.breakdown 
    : capacityData?.breakdown?.filter(w => w.warehouseId === selectedWarehouse);

  const chamberData = filteredBreakdown?.flatMap(warehouse =>
    warehouse?.floors?.flatMap(floor =>
      floor?.chambers?.map(chamber => ({
        name: `${warehouse?.warehouseName} - ${floor?.floor} - ${chamber?.chamber}`,
        filled: chamber?.filled,
        available: chamber?.available,
        total: chamber?.total, // Use the total calculated by the API
        percentFilled: chamber?.percentFilled
      }))
    )
  );

  // Calculate summary statistics
  const totalFloors = filteredBreakdown?.reduce((sum, warehouse) => sum + (warehouse?.floors?.length || 0), 0);
  const totalChambers = filteredBreakdown?.reduce((sum, warehouse) => 
    sum + (warehouse?.floors?.reduce((floorSum, floor) => floorSum + (floor?.chambers?.length || 0), 0) || 0), 0
  );
  // Use the totalCapacity from API response (which is calculated correctly using x*y dimensions)
  const totalCapacity = capacityData?.totalCapacity;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Warehouse Capacity Details</h1>
          <p className="text-gray-600 mt-2">Detailed view of warehouse capacity and utilization</p>
        </div>
        <div className="flex items-center space-x-2">
          {getAlertIcon(capacityData?.alert || 'none')}
          <Badge variant={capacityData?.alert === 'full' ? 'destructive' : capacityData?.alert === 'warning' ? 'secondary' : 'default'}>
            {getAlertText(capacityData?.alert || 'none')}
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estimated Capacity</CardTitle>
            <Warehouse className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{capacityData?.estimatedCapacity?.toLocaleString()}</div>
            <p className="text-xs text-gray-600">General warehouse capacity</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Calculated Capacity</CardTitle>
            <Building2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCapacity?.toLocaleString()}</div>
            <p className="text-xs text-gray-600">Based on chamber dimensions (x*y)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Filled Capacity</CardTitle>
            <Building2 className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{capacityData?.filledCapacity?.toLocaleString()}</div>
            <p className="text-xs text-gray-600">{capacityData?.percentFilled}% utilized</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Capacity</CardTitle>
            <MapPin className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{capacityData?.availableCapacity?.toLocaleString()}</div>
            <p className="text-xs text-gray-600">Free storage units</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Utilization Rate</CardTitle>
            <div className="p-2 rounded-lg bg-blue-100">
              <div className="h-4 w-4 text-blue-600 font-bold">{capacityData?.percentFilled}%</div>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={capacityData?.percentFilled} className="w-full" />
            <p className="text-xs text-gray-600 mt-2">Current utilization</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Warehouse Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Filter by Warehouse</CardTitle>
        </CardHeader>
        <CardContent>
          <select
            value={selectedWarehouse}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedWarehouse(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Warehouses</option>
            {capacityData?.warehouses?.map(warehouse => (
              <option key={warehouse?.id} value={warehouse?.id}>
                {warehouse?.name} - {warehouse?.location}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {/* Charts and Details */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="breakdown">Detailed Breakdown</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Capacity Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Warehouse Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredBreakdown?.map(warehouse => (
                    <div key={warehouse?.warehouseId} className="border rounded-lg p-4">
                      <h3 className="font-semibold text-lg mb-2">{warehouse?.warehouseName}</h3>
                      <div className="grid grid-cols-2 gap-4">
                        {warehouse?.floors?.map(floor => (
                          <div key={floor?.floor} className="text-sm">
                            <div className="font-medium">{floor?.floor} Floor</div>
                            <div className="text-gray-600">
                              {floor?.chambers?.length} chambers
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="breakdown" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Location Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {filteredBreakdown?.map(warehouse => (
                  <div key={warehouse?.warehouseId} className="border rounded-lg p-4">
                    <h3 className="font-semibold text-lg mb-4">{warehouse?.warehouseName}</h3>
                    <div className="space-y-4">
                      {warehouse?.floors?.map(floor => (
                        <div key={floor?.floor} className="border-l-4 border-blue-200 pl-4">
                          <h4 className="font-medium text-md mb-2">{floor?.floor} Floor</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {floor?.chambers?.map(chamber => (
                              <div key={chamber?.chamber} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex justify-between items-center mb-2">
                                  <span className="font-medium">Chamber {chamber?.chamber}</span>
                                </div>
                                <CapacityStatusIndicator
                                  percentFilled={chamber?.percentFilled}
                                  filled={chamber?.filled}
                                  total={chamber?.total}
                                  size="sm"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Chamber Utilization Chart</CardTitle>
              </CardHeader>
              <CardContent>
                              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={chamberData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    angle={-45} 
                    textAnchor="end" 
                    height={100}
                    fontSize={10}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis 
                    fontSize={10}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip 
                    contentStyle={{ fontSize: 12 }}
                  />
                  <Legend 
                    wrapperStyle={{ fontSize: 12 }}
                  />
                  <Bar dataKey="filled" fill="#ef4444" name="Filled" />
                  <Bar dataKey="available" fill="#22c55e" name="Available" />
                </BarChart>
              </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Type-wise Location Allocation</CardTitle>
                <p className="text-sm text-gray-500">Distribution of allocated locations by item type</p>
              </CardHeader>
              <CardContent>
                {typeAllocationData?.success ? (
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="70%">
                      <PieChart>
                        <Pie
                          data={typeAllocationData?.data}
                          cx="50%"
                          cy="45%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {typeAllocationData?.data?.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} locations`, 'Allocated']} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-2 flex flex-wrap gap-3 justify-center">
                      {typeAllocationData?.data?.map((item: any) => (
                        <div key={item?.name} className="flex items-center space-x-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item?.color }}
                          ></div>
                          <span className="text-sm text-gray-600">
                            {item?.name}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 p-2 bg-blue-50 rounded text-center">
                      <div className="text-xs text-blue-800">
                        <strong>Total:</strong> {typeAllocationData?.totalAllocated} locations
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-80 flex items-center justify-center text-gray-500">
                    {loading ? 'Loading allocation data...' : 'No allocation data available'}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
} 