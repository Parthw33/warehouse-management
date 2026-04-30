'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useHotkeys } from 'react-hotkeys-hook';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  MapPin,
  Edit,
  Trash2,
  Plus,
  Building2,
  Phone,
  FileText,
  User2,
  Package,
  Info,
  Search,
  Filter,
} from 'lucide-react';
import { toast } from 'sonner';
import { WarehouseForm } from './WarehouseForm';
import type { User, Warehouses } from '@/types/warehouse';
import {
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
  getWarehouse,
} from '@/app/actions/warehouseActions';
import { WarehouseCardList } from './WarehouseDisplayCard';
import { EmptyWarehouseState } from './EmptyWarehouseState';
import { EditableField } from './EditableField';
import { useLanguage } from '@/contexts/LanguageContext';

interface WarehousesClientProps {
  warehouse: Warehouses | null;
  users: User[];
  currentUserId?: string;
}

export function WarehousesClient({ warehouse, users, currentUserId }: WarehousesClientProps) {
  const { currentLanguage: globalLanguage, changeLanguage, t } = useLanguage();
  const [currentWarehouse, setCurrentWarehouse] = useState<Warehouses | null>(warehouse || null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouses | null>(warehouse || null);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouses | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editingFields, setEditingFields] = useState<Record<string, boolean>>({});
  const [chamberSearchTerm, setChamberSearchTerm] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('');

  // Get current user
  const currentUser = currentUserId ? users.find((user) => user.id === currentUserId) : users[0];

  // Only show delete button if user is exactly 'superadmin' (case-insensitive)
  const isSuperAdmin =
    !!currentUser &&
    typeof currentUser.role === 'string' &&
    currentUser.role.toLowerCase() === 'superadmin';
  // Only show delete button if user is superadmin (case-insensitive)
  useEffect(() => {
    setCurrentWarehouse(warehouse);
    setSelectedWarehouse(warehouse);
  }, [warehouse]);

  const availableFloors = useMemo(() => {
    if (!selectedWarehouse?.chambers) return [];
    const floors = Array.from(
      new Set<number>(selectedWarehouse.chambers.map((chamber: any) => Number(chamber.floor)))
    );
    return floors.sort((a, b) => a - b);
  }, [selectedWarehouse?.chambers]);

  const filteredChambers = useMemo(() => {
    if (!selectedWarehouse?.chambers) return [];
    let filtered = selectedWarehouse.chambers;
    if (chamberSearchTerm.trim()) {
      filtered = filtered.filter((chamber: any) =>
        chamber.name.toLowerCase().includes(chamberSearchTerm.toLowerCase().trim())
      );
    }
    if (selectedFloor) {
      filtered = filtered.filter((chamber: any) => chamber.floor.toString() === selectedFloor);
    }
    return filtered;
  }, [selectedWarehouse?.chambers, chamberSearchTerm, selectedFloor]);

  const handleCreate = async (formData: FormData) => {
    try {
      setIsCreating(true);
      const result = await createWarehouse(formData);
      if (result?.error) throw new Error(result.error);
      setCurrentWarehouse(result.warehouse as Warehouses);
      setSelectedWarehouse(result.warehouse as Warehouses);
      setIsCreating(false);
      setEditingWarehouse(null);
      toast.success('Warehouse created successfully');
      globalThis.dispatchEvent(new CustomEvent('warehouse-updated'));
      return { success: true };
    } catch (error: any) {
      toast.error(error.message || 'Failed to create warehouse');
      setIsCreating(false);
      setEditingWarehouse(null);
      return { error: error.message };
    }
  };

  const handleUpdate = async (formData: FormData) => {
    if (!selectedWarehouse?.id) return { error: 'No warehouse selected' };
    try {
      setIsUpdating(true);
      const result = await updateWarehouse(selectedWarehouse.id, formData);
      if (result.error) throw new Error(result.error);
      const updatedWarehouse = await getWarehouse();
      if (updatedWarehouse?.warehouse) {
        setSelectedWarehouse(updatedWarehouse.warehouse as Warehouses);
        setCurrentWarehouse(updatedWarehouse.warehouse as Warehouses);
      } else {
        setSelectedWarehouse(null);
        setCurrentWarehouse(null);
      }
      setEditingFields({});
      setEditingWarehouse(null);
      setIsUpdating(false);
      toast.success('Warehouse updated successfully');
      window.dispatchEvent(new CustomEvent('warehouse-updated'));
      return { success: true };
    } catch (error: any) {
      toast.error(error.message || 'Failed to update warehouse');
      setIsUpdating(false);
      setEditingWarehouse(null);
      return { error: error.message };
    }
  };

  const handleFieldUpdate = async (field: string, value: string | number | boolean) => {
    if (!selectedWarehouse?.id) return;
    try {
      setIsUpdating(true);
      const formData = new FormData();
      formData.append('name', selectedWarehouse.name);
      formData.append('gstin', selectedWarehouse.gstin || '');
      formData.append('registrationNumber', selectedWarehouse.registrationNumber || '');
      formData.append('location', selectedWarehouse.location || '');
      formData.append('contactNumber', selectedWarehouse.contactNumber || '');
      formData.append('capacity', selectedWarehouse.capacity?.toString() || '');
      formData.append('description', selectedWarehouse.description || '');
      formData.append('managerId', selectedWarehouse.manager?.id || '');
      formData.append('isActive', selectedWarehouse.isActive ? 'true' : 'false');
      if (selectedWarehouse.chambers && selectedWarehouse.chambers.length > 0) {
        formData.append('chambers', JSON.stringify(selectedWarehouse.chambers));
      }
      formData.set(field, value.toString());
      const result = await updateWarehouse(selectedWarehouse.id, formData);
      if (result.error) throw new Error(result.error);
      try {
        const updatedWarehouse = await getWarehouse();
        if (updatedWarehouse?.warehouse) {
          setSelectedWarehouse(updatedWarehouse.warehouse as Warehouses);
          setCurrentWarehouse(updatedWarehouse.warehouse as Warehouses);
        } else {
          setSelectedWarehouse(null);
          setCurrentWarehouse(null);
        }
      } catch (error) {
        console.error('Error refreshing data:', error);
        toast.error('Error refreshing data');
      }
      setEditingFields((prev) => ({ ...prev, [field]: false }));
      toast.success(`${field.charAt(0).toUpperCase() + field.slice(1)} updated successfully`);
      window.dispatchEvent(new CustomEvent('warehouse-updated'));
      localStorage.setItem('warehouse-updated', Date.now().toString());
    } catch (error: any) {
      toast.error(error.message || `Failed to update ${field}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string, userRole: string) => {
    try {
      const result = await deleteWarehouse(id, userRole);
      if (result.error) throw new Error(result.error);
      setCurrentWarehouse(null);
      setSelectedWarehouse(null);
      toast.success('Warehouse deleted successfully');
      window.dispatchEvent(new CustomEvent('warehouse-updated'));
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete warehouse');
    }
  };

  useHotkeys('ctrl+n', (e: KeyboardEvent) => {
    e.preventDefault();
    setIsCreating(true);
  });

  useHotkeys('esc', (e: KeyboardEvent) => {
    if (isCreating || editingWarehouse) {
      setIsCreating(false);
      setEditingWarehouse(null);
    }
  });

  useEffect(() => {
    setChamberSearchTerm('');
    setSelectedFloor('');
  }, [selectedWarehouse]);

  if (isCreating || editingWarehouse) {
    return (
      <WarehouseForm
        users={users}
        initialData={editingWarehouse || undefined}
        onSubmit={editingWarehouse ? handleUpdate : handleCreate}
        onCancel={() => {
          setIsCreating(false);
          setEditingWarehouse(null);
        }}
      />
    );
  }

  if (!currentWarehouse) {
    return <EmptyWarehouseState onCreateWarehouse={() => setIsCreating(true)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center items-start">
        <div>
          <h1 className="text-2xl font-bold">{t('warehouseDetails')}</h1>
          <div>
            <Info className="inline-block mr-2 h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{t('warehouseSubtitle')}</span>
          </div>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          {!currentWarehouse && (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Warehouse
            </Button>
          )}
          {selectedWarehouse && isSuperAdmin && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-500 hover:bg-red-50 hover:text-red-600"
                  title="Delete Warehouse"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Warehouse</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete <strong>{selectedWarehouse.name}</strong>? This
                    action cannot be undone and will permanently remove all warehouse data including
                    chambers and inventory.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDelete(selectedWarehouse.id, currentUser?.role || '')}
                    className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                  >
                    Delete Warehouse
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <div className="p-4">
        <WarehouseCardList
          warehouses={currentWarehouse ? [currentWarehouse] : []}
          selectedWarehouse={selectedWarehouse}
          onSelect={(w) => setSelectedWarehouse(w)}
          onEdit={(w) => setEditingWarehouse(w)}
        />
      </div>

      {selectedWarehouse && (
        <div className="pt-4 scroll-mt-16" id="warehouse-details">
          <Card>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Warehouse Details</span>
                <div className="flex gap-2 items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingWarehouse(selectedWarehouse)}
                    title="Edit Warehouse"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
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
                      onSave={(value) => handleFieldUpdate('name', value)}
                    />
                    <EditableField
                      label="Location"
                      value={selectedWarehouse.location || ''}
                      icon={<MapPin className="h-4 w-4" />}
                      isEditing={editingFields['location'] || false}
                      onEdit={() => setEditingFields((prev) => ({ ...prev, location: true }))}
                      onCancel={() => setEditingFields((prev) => ({ ...prev, location: false }))}
                      onSave={(value) => handleFieldUpdate('location', value)}
                    />
                    <EditableField
                      label="Capacity"
                      value={selectedWarehouse.capacity || ''}
                      type="number"
                      icon={<Package className="h-4 w-4" />}
                      isEditing={editingFields['capacity'] || false}
                      onEdit={() => setEditingFields((prev) => ({ ...prev, capacity: true }))}
                      onCancel={() => setEditingFields((prev) => ({ ...prev, capacity: false }))}
                      onSave={(value) => handleFieldUpdate('capacity', value)}
                    />
                    <EditableField
                      label="Contact Number"
                      value={selectedWarehouse.contactNumber || ''}
                      icon={<Phone className="h-4 w-4" />}
                      isEditing={editingFields['contactNumber'] || false}
                      onEdit={() => setEditingFields((prev) => ({ ...prev, contactNumber: true }))}
                      onCancel={() =>
                        setEditingFields((prev) => ({ ...prev, contactNumber: false }))
                      }
                      onSave={(value) => handleFieldUpdate('contactNumber', value)}
                    />
                    <EditableField
                      label="GSTIN"
                      value={selectedWarehouse.gstin || ''}
                      icon={<FileText className="h-4 w-4" />}
                      isEditing={editingFields['gstin'] || false}
                      onEdit={() => setEditingFields((prev) => ({ ...prev, gstin: true }))}
                      onCancel={() => setEditingFields((prev) => ({ ...prev, gstin: false }))}
                      onSave={(value) => handleFieldUpdate('gstin', value)}
                    />
                    <EditableField
                      label="Registration Number"
                      value={selectedWarehouse.registrationNumber || ''}
                      icon={<FileText className="h-4 w-4" />}
                      isEditing={editingFields['registrationNumber'] || false}
                      onEdit={() =>
                        setEditingFields((prev) => ({ ...prev, registrationNumber: true }))
                      }
                      onCancel={() =>
                        setEditingFields((prev) => ({ ...prev, registrationNumber: false }))
                      }
                      onSave={(value) => handleFieldUpdate('registrationNumber', value)}
                    />
                    <div className="col-span-1 md:col-span-2">
                      <EditableField
                        label="Description"
                        value={selectedWarehouse.description || ''}
                        type="textarea"
                        icon={<FileText className="h-4 w-4" />}
                        isEditing={editingFields['description'] || false}
                        onEdit={() => setEditingFields((prev) => ({ ...prev, description: true }))}
                        onCancel={() =>
                          setEditingFields((prev) => ({ ...prev, description: false }))
                        }
                        onSave={(value) => handleFieldUpdate('description', value)}
                      />
                    </div>
                    <EditableField
                      label="Warehouse Manager"
                      value={selectedWarehouse.manager?.id || 'no-manager'}
                      type="select"
                      options={[
                        { value: 'no-manager', label: 'No Manager' },
                        ...users
                          .filter((user) => user.role?.toLowerCase() === 'manager')
                          .map((user) => ({ value: user.id, label: user.name })),
                      ]}
                      icon={<User2 className="h-4 w-4" />}
                      isEditing={editingFields['managerId'] || false}
                      onEdit={() => setEditingFields((prev) => ({ ...prev, managerId: true }))}
                      onCancel={() => setEditingFields((prev) => ({ ...prev, managerId: false }))}
                      onSave={(value) =>
                        handleFieldUpdate('managerId', value === 'no-manager' ? '' : value)
                      }
                    />
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="active-status"
                        checked={selectedWarehouse.isActive}
                        onCheckedChange={(checked) => handleFieldUpdate('isActive', checked)}
                      />
                      <Label htmlFor="active-status">Active</Label>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="chambers" className="space-y-6">
                  <div className="font-semibold text-lg mb-2">
                    Chambers
                    {chamberSearchTerm && ` matching "${chamberSearchTerm}"`}
                    {selectedFloor && ` on floor ${selectedFloor}`}
                  </div>
                  {/* Chambers Grid */}
                  <div>
                    {selectedWarehouse.chambers && selectedWarehouse.chambers.length > 0 ? (
                      filteredChambers.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {filteredChambers.map((chamber: any, index: any) => (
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
                          <Search className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                          <h3 className="text-lg font-medium mb-2">No chambers found</h3>
                          <p>No chambers match your current search criteria.</p>
                          <button
                            onClick={() => {
                              setChamberSearchTerm('');
                              setSelectedFloor('');
                            }}
                            className="mt-4 text-sm text-primary hover:underline"
                          >
                            Clear filters
                          </button>
                        </div>
                      )
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No chambers defined for this warehouse.
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
