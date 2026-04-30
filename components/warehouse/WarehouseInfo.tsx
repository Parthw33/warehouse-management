'use client';

import { useWarehouse } from '@/hooks/useWarehouse';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, MapPin, Phone, FileText, RefreshCw, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

/**
 * Example component showing how to use the useWarehouse hook
 * This component displays warehouse information with automatic caching
 */
export function WarehouseInfo() {
  const { warehouse, loading, error, refresh, fromCache } = useWarehouse();

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={refresh} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!warehouse) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-center text-muted-foreground">No warehouse configured</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Warehouse Information
        </CardTitle>
        <div className="flex items-center gap-2">
          {fromCache && (
            <Badge variant="secondary" className="text-xs">
              Cached
            </Badge>
          )}
          <Button onClick={refresh} variant="ghost" size="sm">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold text-xl">{warehouse.name}</h3>
          {warehouse.location && (
            <div className="flex items-center gap-2 text-muted-foreground mt-1">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">{warehouse.location}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
          {warehouse.gstin && (
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 mt-1 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">GSTIN</p>
                <p className="text-sm font-medium">{warehouse.gstin}</p>
              </div>
            </div>
          )}

          {warehouse.contactNumber && (
            <div className="flex items-start gap-2">
              <Phone className="h-4 w-4 mt-1 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Contact</p>
                <p className="text-sm font-medium">{warehouse.contactNumber}</p>
              </div>
            </div>
          )}

          {warehouse.registrationNumber && (
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 mt-1 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Registration No.</p>
                <p className="text-sm font-medium">{warehouse.registrationNumber}</p>
              </div>
            </div>
          )}

          {warehouse.manager && (
            <div className="flex items-start gap-2">
              <Building2 className="h-4 w-4 mt-1 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Manager</p>
                <p className="text-sm font-medium">{warehouse.manager.name}</p>
                <p className="text-xs text-muted-foreground">{warehouse.manager.email}</p>
              </div>
            </div>
          )}
        </div>

        {warehouse.description && (
          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground mb-1">Description</p>
            <p className="text-sm">{warehouse.description}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


