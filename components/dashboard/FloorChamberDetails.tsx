'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Warehouses, Chamber } from '@/types/warehouse';
import { useCapacityRefresh } from '../../app/dashboard/context/CapacityRefreshContext';
import { getChamberDetails } from '@/app/actions/capacityReportActions';
import { useLanguage } from '@/contexts/LanguageContext';

interface FloorChamberDetailsProps {
  warehouses: Warehouses[];
}

interface ChamberDetails {
  name: string;
  xDimension: { from: number; to: number };
  yDimension: { from: number; to: number };
  calculatedCapacity: number;
  filledLocations: number;
  filledPercentage: number;
  availableLocations: number;
}

const FloorChamberDetails: React.FC<FloorChamberDetailsProps> = ({ warehouses }) => {
  const { t } = useLanguage();
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('');
  const [selectedFloor, setSelectedFloor] = useState<string>('');
  const [availableFloors, setAvailableFloors] = useState<string[]>([]);
  const [chamberDetails, setChamberDetails] = useState<ChamberDetails[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const { subscribe } = useCapacityRefresh();
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Subscribe to capacity refresh events
  useEffect(() => {
    const unsubscribe = subscribe(() => setRefreshTrigger((prev) => prev + 1));
    return unsubscribe;
  }, [subscribe]);

  // Get unique floors from the selected warehouse
  useEffect(() => {
    if (selectedWarehouse) {
      const warehouse = warehouses.find(w => w.id === selectedWarehouse);
      if (warehouse && warehouse.chambers) {
        const floors = Array.from(new Set(warehouse.chambers.map((chamber: any) => String(chamber.floor)))).sort() as string[];
        setAvailableFloors(floors);
      } else {
        setAvailableFloors([]);
      }
      setSelectedFloor('');
      setChamberDetails([]);
    }
  }, [selectedWarehouse, warehouses]);

  // Calculate chamber details when floor is selected or capacity is refreshed
  useEffect(() => {
    if (selectedWarehouse && selectedFloor) {
      fetchChamberDetails();
    } else {
      setChamberDetails([]);
    }
  }, [selectedWarehouse, selectedFloor, refreshTrigger]);

  const fetchChamberDetails = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await getChamberDetails(selectedWarehouse, selectedFloor);
      if (result.success) {
        const details: ChamberDetails[] = result.data?.chambers?.map((chamber: any) => ({
          name: chamber.name,
          xDimension: chamber.xDimension,
          yDimension: chamber.yDimension,
          calculatedCapacity: chamber.calculatedCapacity,
          filledLocations: chamber.filledLocations,
          filledPercentage: chamber.filledPercentage,
          availableLocations: chamber.calculatedCapacity - chamber.filledLocations
        })) || [];
        setChamberDetails(details);
      } else {
        setError(result.error || 'Failed to fetch chamber details');
      }
    } catch (error) {
      setError('Network error while fetching chamber details');
    } finally {
      setLoading(false);
    }
  };

  const handleFloorSelect = () => {
    if (selectedFloor) {
      setIsDialogOpen(true);
    }
  };

  const getCapacityStatus = (filledPercentage: number) => {
    if (filledPercentage >= 100) return 'full';
    if (filledPercentage >= 90) return 'warning';
    if (filledPercentage >= 75) return 'moderate';
    return 'available';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'full': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      case 'moderate': return 'bg-orange-500';
      default: return 'bg-green-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'full': return 'Full';
      case 'warning': return 'Warning';
      case 'moderate': return 'Moderate';
      default: return 'Available';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          📊 {t('floorChamberDetailsTitle')}
        </CardTitle>
        <CardDescription>
          {t('floorChamberDetailsDescription')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Warehouse Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">{t('selectWarehouse')}</label>
          <Select value={selectedWarehouse} onValueChange={setSelectedWarehouse}>
            <SelectTrigger>
                              <SelectValue placeholder={t('chooseWarehouse')} />
            </SelectTrigger>
            <SelectContent>
              {warehouses.map((warehouse) => (
                <SelectItem key={warehouse.id} value={warehouse.id}>
                  {warehouse?.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Floor Selection */}
        {selectedWarehouse && (
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('selectFloor')}</label>
            <div className="flex gap-2">
              <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                <SelectTrigger className="flex-1">
                                      <SelectValue placeholder={t('chooseFloor')} />
                </SelectTrigger>
                <SelectContent>
                  {availableFloors.map((floor) => (
                    <SelectItem key={floor} value={floor}>
                      Floor {floor}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={handleFloorSelect}
                    disabled={!selectedFloor || loading}
                    className="px-4"
                  >
                    {loading ? 'Loading...' : t('viewChambers')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {t('floorChamberDetails').replace('{floor}', selectedFloor)}
                    </DialogTitle>
                                         <DialogDescription>
                       {t('floorChamberDetailsDialogDescription')}
                     </DialogDescription>
                  </DialogHeader>
                  
                  {loading ? (
                    <div className="flex items-center justify-center p-8">
                      <div className="text-gray-500">{t('loadingChamberDetails')}</div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                      {chamberDetails?.map((chamber) => {
                        const status = getCapacityStatus(chamber?.filledPercentage);
                        return (
                          <Card key={chamber?.name} className="relative">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">{chamber?.name}</CardTitle>
                                <Badge 
                                  variant="secondary" 
                                  className={`${getStatusColor(status)} text-white`}
                                >
                                  {getStatusText(status)}
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                              {/* Dimensions */}
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">{t('xDimension')}:</span>
                                  <span className="font-medium">
                                    {chamber?.xDimension?.from} - {chamber?.xDimension?.to}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">{t('yDimension')}:</span>
                                  <span className="font-medium">
                                    {chamber?.yDimension?.from} - {chamber?.yDimension?.to}
                                  </span>
                                </div>
                              </div>

                              {/* Capacity Information */}
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">{t('approxCapacity')}:</span>
                                  <span className="font-medium">{chamber?.calculatedCapacity}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">{t('filledLocations')}:</span>
                                  <span className="font-medium">{chamber?.filledLocations}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">{t('available')}:</span>
                                  <span className="font-medium">{chamber?.availableLocations}</span>
                                </div>
                              </div>

                              {/* Progress Bar */}
                                                             <div className="space-y-1">
                                 <div className="flex justify-between text-xs text-muted-foreground">
                                   <span>{t('occupancy')}</span>
                                   <span>{chamber?.filledPercentage?.toFixed(1)}%</span>
                                 </div>
                                 <Progress 
                                   value={chamber?.filledPercentage} 
                                   className="h-2"
                                 />
                               </div>

                              {/* Status Indicator */}
                                                             {chamber?.filledPercentage >= 100 && (
                                 <div className="text-xs text-red-600 font-medium text-center">
                                   {t('chamberFullyOccupied')}
                                 </div>
                               )}
                               {chamber?.filledPercentage >= 90 && chamber?.filledPercentage < 100 && (
                                 <div className="text-xs text-yellow-600 font-medium text-center">
                                   {t('chamberNearlyFull')}
                                 </div>
                               )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}

                  {/* Summary */}
                  {chamberDetails.length > 0 && (
                                         <div className="mt-6 p-4 bg-muted rounded-lg">
                       <h4 className="font-medium mb-2">{t('floorSummary')}</h4>
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                         <div>
                           <span className="text-muted-foreground">{t('totalChambers')}:</span>
                           <div className="font-medium">{chamberDetails?.length}</div>
                         </div>
                         <div>
                           <span className="text-muted-foreground">{t('totalApproxCapacity')}:</span>
                           <div className="font-medium">
                             {chamberDetails?.reduce((sum, c) => sum + (c?.calculatedCapacity || 0), 0)}
                           </div>
                         </div>
                         <div>
                           <span className="text-muted-foreground">{t('totalFilled')}:</span>
                           <div className="font-medium">
                             {chamberDetails?.reduce((sum, c) => sum + (c?.filledLocations || 0), 0)}
                           </div>
                         </div>
                         <div>
                           <span className="text-muted-foreground">{t('totalAvailable')}:</span>
                           <div className="font-medium">
                             {chamberDetails?.reduce((sum, c) => sum + (c?.availableLocations || 0), 0)}
                           </div>
                         </div>
                       </div>
                     </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        {selectedWarehouse && selectedFloor && chamberDetails.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                         <Card>
               <CardContent className="p-4">
                 <div className="text-2xl font-bold">
                   {chamberDetails?.length}
                 </div>
                 <div className="text-sm text-muted-foreground">{t('chambers')}</div>
               </CardContent>
             </Card>
             <Card>
               <CardContent className="p-4">
                 <div className="text-2xl font-bold">
                   {chamberDetails?.reduce((sum, c) => sum + (c?.calculatedCapacity || 0), 0)}
                 </div>
                 <div className="text-sm text-muted-foreground">{t('totalApproxCapacity')}</div>
               </CardContent>
             </Card>
             <Card>
               <CardContent className="p-4">
                 <div className="text-2xl font-bold">
                   {chamberDetails?.reduce((sum, c) => sum + (c?.filledLocations || 0), 0)}
                 </div>
                 <div className="text-sm text-muted-foreground">{t('filledLocations')}</div>
               </CardContent>
             </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FloorChamberDetails; 