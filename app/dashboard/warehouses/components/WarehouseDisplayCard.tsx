'use client';

import { Building2, Edit, Info, MapPin, Package, Phone, User2 } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Warehouses } from '@/types/warehouse';

interface Manager {
  id: string;
  name: string;
  email: string;
}

interface WarehouseCardListProps {
  warehouses: Warehouses[];
  selectedWarehouse: Warehouses | null;
  onSelect: (warehouse: Warehouses) => void;
  onEdit: (warehouse: Warehouses) => void;
}

export function WarehouseCardList({
  warehouses,
  selectedWarehouse,
  onSelect,
  onEdit,
}: WarehouseCardListProps) {
  const handleWarehouseSelect = (warehouse: Warehouses) => {
    onSelect(warehouse);
    // Use setTimeout to ensure state update happens first
    setTimeout(() => {
      const detailsSection = document.getElementById('warehouse-details');
      if (detailsSection) {
        detailsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <div className="space-y-4">
      {warehouses.map((warehouse) => (
        <Card
          key={warehouse.id}
          className={`group relative overflow-hidden border border-border/50 hover:border-border transition-all duration-300 hover:shadow-lg cursor-pointer bg-card/50 backdrop-blur-sm rounded-xl ${
            selectedWarehouse?.id === warehouse.id
              ? 'ring-2 ring-primary/50 shadow-lg border-primary/20'
              : ''
          }`}
          onClick={() => handleWarehouseSelect(warehouse)}
        >
          {/* Status indicator */}
          <div className="absolute top-3 right-3 z-10">
            <div
              className={`w-2 h-2 rounded-full ${
                warehouse.isActive ? 'bg-green-500' : 'bg-gray-400'
              } shadow-sm`}
            />
          </div>

          <CardHeader className="pb-3 sm:pb-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between pr-6">
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                  <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0 mt-0.5" />
                  <CardTitle className="text-base sm:text-lg font-semibold leading-tight truncate group-hover:text-primary transition-colors">
                    {warehouse.name}
                  </CardTitle>
                </div>
              </div>

              {warehouse.location && (
                <div className="flex items-center space-x-2 text-muted-foreground text-xs sm:text-sm">
                  <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="truncate">{warehouse.location}</span>
                </div>
              )}

              <Badge
                variant={warehouse.isActive ? 'default' : 'secondary'}
                className={`text-xs font-medium px-2 py-1 w-fit ${
                  warehouse.isActive
                    ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
                    : 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
                }`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                    warehouse.isActive ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                />
                {warehouse.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="pb-3 sm:pb-4">
            {/* Mobile Layout - Stacked */}
            <div className="block sm:hidden space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Package className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-muted-foreground">Capacity</span>
                </div>
                <span className="text-sm font-semibold">
                  {warehouse.capacity ? `${warehouse.capacity.toLocaleString()}` : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <User2 className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium text-muted-foreground">Manager</span>
                </div>
                <span className="text-sm font-semibold truncate ml-2 max-w-[120px]">
                  {warehouse.manager?.name || 'Unassigned'}
                </span>
              </div>

              {warehouse.contactNumber && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-muted-foreground">Contact</span>
                  </div>
                  <span className="text-sm font-semibold">{warehouse.contactNumber}</span>
                </div>
              )}

              {warehouse.chambers && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">Chambers</span>
                  <span className="text-sm font-semibold">
                    {Array.isArray(warehouse.chambers) ? warehouse.chambers.length : '—'}
                  </span>
                </div>
              )}
            </div>

            {/* Desktop Layout - Grid */}
            <div className="hidden sm:block">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center space-x-2">
                    <Package className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-muted-foreground">Capacity</span>
                  </div>
                  <span className="text-sm font-semibold">
                    {warehouse.capacity ? `${warehouse.capacity.toLocaleString()}` : '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center space-x-2">
                    <User2 className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-muted-foreground">Manager</span>
                  </div>
                  <span className="text-sm font-semibold truncate ml-2">
                    {warehouse.manager?.name || 'Unassigned'}
                  </span>
                </div>

                {warehouse.contactNumber && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-muted-foreground">Contact</span>
                    </div>
                    <span className="text-sm font-semibold">{warehouse.contactNumber}</span>
                  </div>
                )}
              </div>

              {warehouse.chambers && (
                <div className="pt-3 mt-4 border-t border-border/50">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Chambers</span>
                    <span className="font-medium">
                      {Array.isArray(warehouse.chambers) ? warehouse.chambers.length : '—'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Last Updated - Both Mobile and Desktop */}
            {warehouse.updatedAt && (
              <div className="pt-3 mt-3 border-t border-border/50">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Last Updated</span>
                  <span className="font-medium">
                    {new Date(warehouse.updatedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="pt-0 pb-3 sm:pb-4">
            <div className="flex space-x-2 w-full sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none h-8 sm:h-9 text-xs sm:text-sm sm:px-4 hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  handleWarehouseSelect(warehouse);
                }}
              >
                <Info className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                <span className="hidden sm:inline">View Details</span>
                <span className="sm:hidden">View</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none h-8 sm:h-9 text-xs sm:text-sm sm:px-4 hover:bg-secondary hover:text-secondary-foreground transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  handleWarehouseSelect(warehouse);
                  onEdit(warehouse);
                }}
              >
                <Edit className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                Edit
              </Button>
            </div>
          </CardFooter>

          <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </Card>
      ))}
    </div>
  );
}
