'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Plus, Edit, Eye, Mail, Phone, MapPin } from 'lucide-react';

const suppliersData = [
  {
    id: 1,
    name: 'Apple Inc.',
    contact: 'John Smith',
    email: 'john.smith@apple.com',
    phone: '+1 (555) 123-4567',
    address: 'Cupertino, CA, USA',
    products: 45,
    activeOrders: 3,
    totalSpent: '$245,750.00',
    rating: 4.9,
    status: 'Active',
    lastOrder: '2024-01-20',
  },
  {
    id: 2,
    name: 'Samsung',
    contact: 'Sarah Wilson',
    email: 'sarah.wilson@samsung.com',
    phone: '+1 (555) 234-5678',
    address: 'Austin, TX, USA',
    products: 32,
    activeOrders: 2,
    totalSpent: '$189,420.00',
    rating: 4.7,
    status: 'Active',
    lastOrder: '2024-01-18',
  },
  {
    id: 3,
    name: 'Dell Technologies',
    contact: 'Mike Johnson',
    email: 'mike.johnson@dell.com',
    phone: '+1 (555) 345-6789',
    address: 'Round Rock, TX, USA',
    products: 28,
    activeOrders: 1,
    totalSpent: '$156,890.00',
    rating: 4.5,
    status: 'Active',
    lastOrder: '2024-01-15',
  },
  {
    id: 4,
    name: 'Sony Corporation',
    contact: 'Emily Davis',
    email: 'emily.davis@sony.com',
    phone: '+1 (555) 456-7890',
    address: 'San Diego, CA, USA',
    products: 15,
    activeOrders: 0,
    totalSpent: '$78,230.00',
    rating: 4.3,
    status: 'Inactive',
    lastOrder: '2023-12-28',
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Active':
      return 'bg-green-100 text-green-800';
    case 'Inactive':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getRatingColor = (rating: number) => {
  if (rating >= 4.5) return 'text-green-600';
  if (rating >= 4.0) return 'text-yellow-600';
  return 'text-red-600';
};

export default function SuppliersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Supplier Management</h1>
          <p className="text-sm text-gray-500">Manage your suppliers and vendor relationships</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Add New Supplier
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Suppliers</p>
                <p className="text-2xl font-bold">47</p>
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
                <p className="text-sm text-gray-600">Active Suppliers</p>
                <p className="text-2xl font-bold text-green-600">42</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="h-4 w-4 bg-green-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Orders</p>
                <p className="text-2xl font-bold text-blue-600">23</p>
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
                <p className="text-sm text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-purple-600">$2.1M</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <div className="h-4 w-4 bg-purple-600 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Suppliers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Supplier Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Supplier</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Active Orders</TableHead>
                <TableHead>Total Spent</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suppliersData.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarFallback>
                          {supplier.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{supplier.name}</div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {supplier.address}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{supplier.contact}</div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <Mail className="h-3 w-3 mr-1" />
                        {supplier.email}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <Phone className="h-3 w-3 mr-1" />
                        {supplier.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{supplier.products}</div>
                    <div className="text-sm text-gray-500">products</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{supplier.activeOrders}</div>
                    <div className="text-sm text-gray-500">orders</div>
                  </TableCell>
                  <TableCell className="font-medium">{supplier.totalSpent}</TableCell>
                  <TableCell>
                    <div className={`font-medium ${getRatingColor(supplier.rating)}`}>
                      ⭐ {supplier.rating}
                    </div>
                    <div className="text-sm text-gray-500">rating</div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(supplier.status)}>{supplier.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
