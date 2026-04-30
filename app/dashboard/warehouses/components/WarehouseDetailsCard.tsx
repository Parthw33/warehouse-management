import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Building2, MapPin, Package, Phone, FileText, User2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { EditableField } from './EditableField';
import { Warehouses } from '@/types/warehouse';

interface User {
  id: string;
  name: string;
  role: string;
}

interface Chamber {
  name: string;
  floor: number;
  xDimension: { from: number; to: number };
  yDimension: { from: number; to: number };
  approxCapacity: number;
}

interface WarehouseManager {
  id: string;
  name: string;
}

interface Warehouse {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  location: string | null;
  capacity: number | null;
  managerId: string | null;
  contactNumber: string | null;
  chambers: Chamber[];
  manager: WarehouseManager | null;
  gstin: string | null;
  registrationNumber: string | null;
  description: string | null;
  isActive: boolean;
}

interface Props {
  selectedWarehouse: Warehouses;
  users: User[];
  isSuperAdmin: boolean;
  onEdit: (warehouse: Warehouses) => void;
  onDelete: (warehouseId: string) => void;
  onFieldUpdate: (field: keyof Warehouses, value: any) => void;
}

const WarehouseDetailsCard: React.FC<Props> = ({
  selectedWarehouse,
  users,
  isSuperAdmin,
  onEdit,
  onDelete,
  onFieldUpdate,
}) => {
  const [editingFields, setEditingFields] = useState<Record<string, boolean>>({});
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouses | null>(null);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>Warehouse Details</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onEdit(selectedWarehouse)}>
              <Edit className="h-4 w-4 mr-1" />
              Edit All
            </Button>
            {isSuperAdmin && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-red-500">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Warehouse</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete {selectedWarehouse.name}? This action cannot
                      be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(selectedWarehouse.id)}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="general">
          <TabsList className="mb-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="chambers">Chambers</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <EditableField
                label="Warehouse Name"
                value={selectedWarehouse.name}
                icon={<Building2 className="h-4 w-4" />}
                isEditing={editingFields['name'] || false}
                onEdit={() => setEditingFields((prev) => ({ ...prev, name: true }))}
                onCancel={() => setEditingFields((prev) => ({ ...prev, name: false }))}
                onSave={(value) => onFieldUpdate('name', value)}
              />
              <EditableField
                label="Location"
                value={selectedWarehouse.location || ''}
                icon={<MapPin className="h-4 w-4" />}
                isEditing={editingFields['location'] || false}
                onEdit={() => setEditingFields((prev) => ({ ...prev, location: true }))}
                onCancel={() => setEditingFields((prev) => ({ ...prev, location: false }))}
                onSave={(value) => onFieldUpdate('location', value)}
              />
              <EditableField
                label="Capacity"
                value={selectedWarehouse.capacity || ''}
                type="number"
                icon={<Package className="h-4 w-4" />}
                isEditing={editingFields['capacity'] || false}
                onEdit={() => setEditingFields((prev) => ({ ...prev, capacity: true }))}
                onCancel={() => setEditingFields((prev) => ({ ...prev, capacity: false }))}
                onSave={(value) => onFieldUpdate('capacity', value)}
              />
              <EditableField
                label="Contact Number"
                value={selectedWarehouse.contactNumber || ''}
                icon={<Phone className="h-4 w-4" />}
                isEditing={editingFields['contactNumber'] || false}
                onEdit={() => setEditingFields((prev) => ({ ...prev, contactNumber: true }))}
                onCancel={() => setEditingFields((prev) => ({ ...prev, contactNumber: false }))}
                onSave={(value) => onFieldUpdate('contactNumber', value)}
              />
              <EditableField
                label="GSTIN"
                value={selectedWarehouse.gstin || ''}
                icon={<FileText className="h-4 w-4" />}
                isEditing={editingFields['gstin'] || false}
                onEdit={() => setEditingFields((prev) => ({ ...prev, gstin: true }))}
                onCancel={() => setEditingFields((prev) => ({ ...prev, gstin: false }))}
                onSave={(value) => onFieldUpdate('gstin', value)}
              />
              <EditableField
                label="Registration Number"
                value={selectedWarehouse.registrationNumber || ''}
                icon={<FileText className="h-4 w-4" />}
                isEditing={editingFields['registrationNumber'] || false}
                onEdit={() => setEditingFields((prev) => ({ ...prev, registrationNumber: true }))}
                onCancel={() =>
                  setEditingFields((prev) => ({ ...prev, registrationNumber: false }))
                }
                onSave={(value) => onFieldUpdate('registrationNumber', value)}
              />
              <div className="col-span-1 md:col-span-2">
                <EditableField
                  label="Description"
                  value={selectedWarehouse.description || ''}
                  type="textarea"
                  icon={<FileText className="h-4 w-4" />}
                  isEditing={editingFields['description'] || false}
                  onEdit={() => setEditingFields((prev) => ({ ...prev, description: true }))}
                  onCancel={() => setEditingFields((prev) => ({ ...prev, description: false }))}
                  onSave={(value) => onFieldUpdate('description', value)}
                />
              </div>
              <EditableField
                label="Warehouse Manager"
                value={selectedWarehouse.manager?.id || ''}
                type="select"
                options={users
                  .filter((user) => user.role === 'MANAGER')
                  .map((user) => ({ value: user.id, label: user.name }))}
                icon={<User2 className="h-4 w-4" />}
                isEditing={editingFields['managerId'] || false}
                onEdit={() => setEditingFields((prev) => ({ ...prev, managerId: true }))}
                onCancel={() => setEditingFields((prev) => ({ ...prev, managerId: false }))}
                onSave={(value) => onFieldUpdate('managerId', value)}
              />
              <div className="flex items-center space-x-2">
                <Switch
                  id="active-status"
                  checked={selectedWarehouse.isActive}
                  onCheckedChange={(checked) => onFieldUpdate('isActive', checked)}
                />
                <Label htmlFor="active-status">Active</Label>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="chambers" className="space-y-4">
            {selectedWarehouse.chambers && selectedWarehouse.chambers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedWarehouse.chambers.map((chamber: any, index: any) => (
                  <Card key={index}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{chamber.name}</CardTitle>
                      <CardDescription>Floor: {chamber.floor}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-muted-foreground">X Dimension:</span>
                            <div>{`${chamber.xDimension.from} - ${chamber.xDimension.to}`}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Y Dimension:</span>
                            <div>{`${chamber.yDimension.from} - ${chamber.yDimension.to}`}</div>
                          </div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Approx Capacity:</span>
                          <div>{chamber.approxCapacity}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No chambers defined for this warehouse.
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default WarehouseDetailsCard;
