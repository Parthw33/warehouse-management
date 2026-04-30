'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ArrowDownToLine, ArrowUpFromLine, Plus, Eye, Package } from 'lucide-react';

const inboundOrders = [
  {
    id: 'PO-2024-001',
    supplier: 'Apple Inc.',
    items: 25,
    eta: '2024-01-25',
    status: 'In Transit',
    total: '$45,250.00',
  },
  {
    id: 'PO-2024-002',
    supplier: 'Samsung',
    items: 18,
    eta: '2024-01-22',
    status: 'Received',
    total: '$23,400.00',
  },
  {
    id: 'PO-2024-003',
    supplier: 'Dell Technologies',
    items: 12,
    eta: '2024-01-28',
    status: 'Pending',
    total: '$18,750.00',
  },
];

const outboundOrders = [
  {
    id: 'SO-2024-157',
    customer: 'TechWorld Store',
    items: 8,
    shipDate: '2024-01-21',
    status: 'Shipped',
    total: '$12,400.00',
  },
  {
    id: 'SO-2024-158',
    customer: 'ElectroMax',
    items: 15,
    shipDate: '2024-01-22',
    status: 'Processing',
    total: '$28,950.00',
  },
  {
    id: 'SO-2024-159',
    customer: 'Mobile Hub',
    items: 6,
    shipDate: '2024-01-23',
    status: 'Dispatched',
    total: '$7,200.00',
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Received':
    case 'Shipped':
    case 'Dispatched':
      return 'bg-green-100 text-green-800';
    case 'In Transit':
    case 'Processing':
      return 'bg-blue-100 text-blue-800';
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
          <p className="text-sm text-gray-500">Manage inbound and outbound orders</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <ArrowDownToLine className="h-4 w-4 mr-2" />
            New Inbound
          </Button>
          <Button>
            <ArrowUpFromLine className="h-4 w-4 mr-2" />
            New Outbound
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold">156</p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Inbound</p>
                <p className="text-2xl font-bold text-green-600">23</p>
              </div>
              <ArrowDownToLine className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Outbound</p>
                <p className="text-2xl font-bold text-orange-600">133</p>
              </div>
              <ArrowUpFromLine className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">In Transit</p>
                <p className="text-2xl font-bold text-blue-600">18</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <div className="h-4 w-4 bg-blue-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="inbound" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="inbound" className="flex items-center">
                <ArrowDownToLine className="h-4 w-4 mr-2" />
                Inbound Orders
              </TabsTrigger>
              <TabsTrigger value="outbound" className="flex items-center">
                <ArrowUpFromLine className="h-4 w-4 mr-2" />
                Outbound Orders
              </TabsTrigger>
            </TabsList>

            <TabsContent value="inbound" className="mt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>ETA</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inboundOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{order.supplier}</TableCell>
                      <TableCell>{order.items} items</TableCell>
                      <TableCell>{order.eta}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{order.total}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="outbound" className="mt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Ship Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {outboundOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell>{order.items} items</TableCell>
                      <TableCell>{order.shipDate}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{order.total}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
