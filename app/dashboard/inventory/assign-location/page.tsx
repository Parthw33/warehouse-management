'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { ArrowLeft, Save, MapPin, Search, Edit, Trash2, Home, Eye, AlertCircle, CheckCircle, X, Package, Users } from 'lucide-react';
import InwardEntriesTable from '@/components/dashboard/InwardEntriesTable';
import { LaborAssignmentDialog } from '@/components/labor/LaborAssignmentDialog';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { useLanguage } from '@/contexts/LanguageContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useSession } from 'next-auth/react';
import { FLOORS, ROWS, COLUMNS, CHAMBERS } from '@/constants/warehouseConstants';
import type { Location, Item, InvoiceDetails } from '@/types/warehouse';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { generateDynamicOptions, getRowsForChamber, getColumnsForChamber } from '@/utils/warehouseUtils';
import type { DynamicOptions } from '@/types/warehouse';
import { useCapacityRefresh } from '../../context/CapacityRefreshContext';

export default function AssignLocationPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { currentLanguage: globalLanguage, changeLanguage, t } = useLanguage();
  const { data: session, update: updateSession } = useSession();
  const { refresh } = useCapacityRefresh();

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetails | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [locationFormData, setLocationFormData] = useState<Location>({ floor: '', chamber: '', row: '', column: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [editMarking, setEditMarking] = useState('');
  const [editQuantity, setEditQuantity] = useState('');
  const [editWeightPerQty, setEditWeightPerQty] = useState('');
  const [dialogError, setDialogError] = useState<string>('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [editingItemInReview, setEditingItemInReview] = useState<string | null>(null);
  const [dynamicOptions, setDynamicOptions] = useState<DynamicOptions>({
    floors: FLOORS,
    chambers: CHAMBERS,
    rows: ROWS,
    columns: COLUMNS,
  });
  const [activeWarehouse, setActiveWarehouse] = useState<any>(null);
  const [hasAutoSearched, setHasAutoSearched] = useState(false);
  const [laborAssignmentOpen, setLaborAssignmentOpen] = useState(false);
  const [assignedLocationData, setAssignedLocationData] = useState<{ locationId: string; invoiceNumber: string; totalBoxes: number } | null>(null);

  // Language is now handled globally via context and header dropdown

  // Fetch active warehouse and generate dynamic options
  const fetchActiveWarehouse = async () => {
    try {
      const result = await getActiveWarehouse();
      if (result.success && result.warehouse) {
        setActiveWarehouse(result.warehouse);
        
        // Generate dynamic options from warehouse chambers
        if (result.warehouse?.chambers && Array.isArray(result.warehouse?.chambers)) {
          const options = generateDynamicOptions(result.warehouse?.chambers as any[]);
          setDynamicOptions(options);
        }
      }
    } catch (error) {
      console.error('Error fetching active warehouse:', error);
    }
  };

  // Fetch active warehouse on component mount
  useEffect(() => {
    fetchActiveWarehouse();
  }, []);

  const handleSearchWithInvoice = useCallback(async (invoice: string) => {
    if (!invoice.trim()) {
      setError('pleaseEnterInvoiceNumber');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/assign-location?invoiceNumber=${invoice}`);
      if (!res.ok) {
        setError('errorInvalidInvoice');
        setInvoiceDetails(null);
        setItems([]);
        return;
      }
      const response = await res.json();

      if (!response || !response.items || response.items.length === 0) {
        setInvoiceDetails(null);
        setItems([]);
        return;
      }

      // Extract customer info from response
      const { customerName, mobile, date, items } = response || {};
      setInvoiceDetails({
        customerName: customerName || '',
        mobileNo: mobile || '',
        farmerName: customerName || '',
        date: date || '',
      });

      // Fetch locations for these items (if needed)
      const itemIds = items?.map((item: any) => item?.id) || [];
      const locRes = await fetch('/api/assign-location/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemIds }),
      });
      let locations: any[] = [];
      if (locRes.ok) {
        locations = await locRes.json();
      }
      // Merge locations into items
      const itemsWithLocation = items?.map((item: any) => {
        const loc = locations?.find((l: any) => l?.inwardItemId === item?.id);
        return {
          ...item,
          inwardLocation: item?.location || (loc && loc?.location
            ? {
              floor: loc.location?.floor,
              chamber: loc.location?.chamber,
              row: loc.location?.row,
              column: loc.location?.column,
            }
            : null),
          customer: loc && loc?.customer ? loc.customer : null,
        };
      }) || [];
      setItems(itemsWithLocation);
    } catch (err) {
      setError('errorLoadInvoice');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-fill invoice number from URL query parameter
  useEffect(() => {
    const invoiceParam = searchParams.get('invoice');
    if (invoiceParam && !hasAutoSearched) {
      setInvoiceNumber(invoiceParam);
      setHasAutoSearched(true);
      // Trigger search automatically after a short delay
      setTimeout(() => {
        handleSearchWithInvoice(invoiceParam);
      }, 100);
    }
  }, [searchParams, hasAutoSearched, handleSearchWithInvoice]);

  const handleSearch = async () => {
    await handleSearchWithInvoice(invoiceNumber);
  };

  const handleResetSearch = () => {
    setInvoiceNumber('');
    setError('');
    setInvoiceDetails(null);
    setItems([]);
  };

  const openDialog = (item: Item) => {
    setSelectedItem(item);
    setLocationFormData(item?.inwardLocation || { floor: '', chamber: '', row: '', column: '' });
    setEditMarking(item?.marking || '');
    setEditQuantity(item?.quantity?.toString() || '');
    setEditWeightPerQty(item?.weightPerUnit?.toString() || '');
    setDialogError('');
    setIsDialogOpen(true);
  };

  const handleFormChange = (field: keyof Location, value: string) => {
    setLocationFormData(prev => ({ ...prev, [field]: value }));
    
    // Reset dependent fields when floor or chamber changes
    if (field === 'floor') {
      setLocationFormData(prev => ({ ...prev, chamber: '', row: '', column: '' }));
    } else if (field === 'chamber') {
      setLocationFormData(prev => ({ ...prev, row: '', column: '' }));
    }
  };

  // Get available chambers for selected floor
  const getAvailableChambers = (floor: string) => {
    if (!activeWarehouse?.chambers || !floor) return [];
    return activeWarehouse.chambers
      ?.filter((chamber: any) => String(chamber?.floor) === floor)
      ?.map((chamber: any) => chamber?.name)
      ?.sort() || [];
  };

  // Get available rows for selected chamber (X dimension)
  const getAvailableRows = (chamberName: string) => {
    if (!activeWarehouse?.chambers || !chamberName) return [];
    const chamber = activeWarehouse.chambers?.find((c: any) => c?.name === chamberName);
    if (!chamber) return [];

    const rows = new Set<string>();
    
    if (chamber?.xDimension?.type === 'number') {
      const from = Number(chamber.xDimension?.from);
      const to = Number(chamber.xDimension?.to);
      for (let i = from; i <= to; i++) {
        rows.add(String(i));
      }
    } else {
      // For string type, generate range if possible
      const from = chamber?.xDimension?.from;
      const to = chamber?.xDimension?.to;
      if (typeof from === 'string' && typeof to === 'string') {
        // Try to generate string range (e.g., A-Z)
        const fromChar = from.charCodeAt(0);
        const toChar = to.charCodeAt(0);
        for (let i = fromChar; i <= toChar; i++) {
          rows.add(String.fromCharCode(i));
        }
      } else {
        rows.add(String(from));
        rows.add(String(to));
      }
    }

    return Array.from(rows).sort();
  };

  // Get available columns for selected chamber (Y dimension)
  const getAvailableColumns = (chamberName: string) => {
    if (!activeWarehouse?.chambers || !chamberName) return [];
    const chamber = activeWarehouse.chambers?.find((c: any) => c?.name === chamberName);
    if (!chamber) return [];

    const columns = new Set<string>();
    
    if (chamber?.yDimension?.type === 'number') {
      const from = Number(chamber.yDimension?.from);
      const to = Number(chamber.yDimension?.to);
      for (let i = from; i <= to; i++) {
        columns.add(String(i));
      }
    } else {
      // For string type, generate range if possible
      const from = chamber?.yDimension?.from;
      const to = chamber?.yDimension?.to;
      if (typeof from === 'string' && typeof to === 'string') {
        // Try to generate string range (e.g., A-Z)
        const fromChar = from.charCodeAt(0);
        const toChar = to.charCodeAt(0);
        for (let i = fromChar; i <= toChar; i++) {
          columns.add(String.fromCharCode(i));
        }
      } else {
        columns.add(String(from));
        columns.add(String(to));
      }
    }

    return Array.from(columns).sort();
  };

  const validateLocationForm = () => {
    if (!locationFormData.floor || !locationFormData.chamber || !locationFormData.row || !locationFormData.column) {
      setDialogError('pleaseSelectAllLocationFields');
      return false;
    }
    if (!editMarking.trim()) {
      setDialogError('pleaseEnterMarking');
      return false;
    }
    if (!editQuantity || Number(editQuantity) <= 0) {
      setDialogError('pleaseEnterValidQuantity');
      return false;
    }
    if (!editWeightPerQty || Number(editWeightPerQty) <= 0) {
      setDialogError('pleaseEnterValidWeight');
      return false;
    }
    return true;
  };

  // Helper to get the exact chamber name from warehouse config
  function getChamberNameFromConfig(floor: string, chamber: string, activeWarehouse: any) {
    if (!activeWarehouse?.chambers) return chamber;
    const match = activeWarehouse.chambers?.find(
      (c: any) => String(c?.floor) === String(floor) && (c?.name === chamber || String(c?.name) === String(chamber))
    );
    return match ? match?.name : chamber;
  }

  const handleSaveLocation = async () => {
    if (!selectedItem || !validateLocationForm()) return;

    setDialogError('');
    // Always use the chamber name from config
    const resolvedChamber = getChamberNameFromConfig(locationFormData.floor, locationFormData.chamber, activeWarehouse);
    const updatedItem = {
      ...selectedItem,
      marking: editMarking?.trim() || '',
      quantity: Number(editQuantity) || 0,
      weightPerUnit: Number(editWeightPerQty) || 0,
      totalWeight: (Number(editQuantity) || 0) * (Number(editWeightPerQty) || 0),
      inwardLocation: locationFormData?.floor && locationFormData?.chamber && locationFormData?.row && locationFormData?.column
        ? { ...locationFormData, chamber: resolvedChamber }
        : null
    };

    try {
      const res = await fetch(`/api/assign-location?invoiceNumber=${invoiceNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [updatedItem] }),
      });

      if (!res.ok) {
        if (res.status === 409) {
          // Use translation key instead of raw API message
          setDialogError('locationOccupiedMessage');
        } else {
          const errorData = await res.json();
          setDialogError('errorUpdateLocation');
        }
        return;
      }

      const updatedItems = items?.map(item =>
        item?.id === selectedItem?.id ? updatedItem : item
      ) || [];
      setItems(updatedItems);
      setIsDialogOpen(false);
      setSelectedItem(null);
      showSuccessToast();
      refresh();
    } catch (err) {
      setDialogError('errorUpdateLocation');
    }
  };

  const showSuccessToast = () => {
    const now = new Date();
    const formatDate = now.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const formatTime = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    setToastMessage(`${t('successLocationSaved')} ${formatDate} at ${formatTime}`);
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 5000);
  };

  const handleRemoveLocation = async () => {
    if (!selectedItem) return;

    try {
      const updatedItem = { ...selectedItem, inwardLocation: null };
      const res = await fetch(`/api/assign-location?invoiceNumber=${invoiceNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [updatedItem] }),
      });

      if (res.ok) {
        const updatedItems = items.map(item =>
          item.id === selectedItem.id ? updatedItem : item
        );
        setItems(updatedItems);
        setIsDialogOpen(false);
        setSelectedItem(null);
        showSuccessToast();
        refresh();
      } else {
        setDialogError('errorRemoveLocation');
      }
    } catch (err) {
      setDialogError('errorRemoveLocation');
    }
  };

  const handleReview = () => {
    setIsReviewDialogOpen(true);
  };

  const handleEditInReview = (item: Item) => {
    setEditingItemInReview(item?.id || '');
    setSelectedItem(item);
    setLocationFormData(item?.inwardLocation || { floor: '', chamber: '', row: '', column: '' });
    setEditMarking(item?.marking || '');
    setEditQuantity(item?.quantity?.toString() || '');
    setEditWeightPerQty(item?.weightPerUnit?.toString() || '');
  };

  const handleSaveInReview = () => {
    if (!selectedItem) return;

    const updatedItem = {
      ...selectedItem,
      marking: editMarking?.trim() || '',
      quantity: Number(editQuantity) || 0,
      weightPerUnit: Number(editWeightPerQty) || 0,
      totalWeight: (Number(editQuantity) || 0) * (Number(editWeightPerQty) || 0),
      inwardLocation: locationFormData?.floor && locationFormData?.chamber && locationFormData?.row && locationFormData?.column
        ? locationFormData
        : null
    };

    const updatedItems = items?.map(item =>
      item?.id === selectedItem?.id ? updatedItem : item
    ) || [];
    setItems(updatedItems);
    setEditingItemInReview(null);
    setSelectedItem(null);
  };

  const handleCancelEditInReview = () => {
    setEditingItemInReview(null);
    setSelectedItem(null);
  };

  const handleRemoveLocationInReview = (itemId: string) => {
    const updatedItems = items?.map(item =>
      item?.id === itemId ? { ...item, inwardLocation: null } : item
    ) || [];
    setItems(updatedItems);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");

    try {
      const itemsToSubmit = items?.map(item => ({
        ...item,
        inwardLocation: item?.inwardLocation ?? null
      })) || [];
      const res = await fetch(`/api/assign-location?invoiceNumber=${invoiceNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: itemsToSubmit }),
      });

      if (!res.ok) {
        if (res.status === 409) {
          const errorData = await res.json();
          setError(errorData.message || 'locationAlreadyOccupied');
        } else {
          setError('errorUpdateLocation');
        }
        return;
      }

      // Store assignment data for labor assignment
      const totalBoxes = itemsToSubmit.reduce((sum: number, item: any) => sum + Number.parseInt(item.quantity || '0'), 0);
      setAssignedLocationData({
        locationId: itemsToSubmit[0]?.id || '', // Use first item's ID as location reference
        invoiceNumber: invoiceNumber,
        totalBoxes: totalBoxes,
      });
      
      setSubmissionSuccess(true);
      setIsReviewDialogOpen(false);
      // Trigger capacity refresh to update dashboard
      refresh();
      
      // Open labor assignment dialog after a short delay
      setTimeout(() => {
        setLaborAssignmentOpen(true);
      }, 1000);
    } catch (err) {
      setError('errorUpdateLocation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatLocation = (location: Location | null) => {
    if (!location?.floor || !location?.chamber || !location?.row || !location?.column) {
      return t('notAssigned');
    }
    return `${location.floor}/${location.chamber}/${location.row}${location.column}`;
  };

  const getItemsWithLocations = () => items?.filter(item => item?.inwardLocation) || [];
  const getItemsWithoutLocations = () => items?.filter(item => !item?.inwardLocation) || [];

  // Success Screen
  if (submissionSuccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
        <Card className="w-full max-w-lg border-green-200 shadow-lg">
          <CardContent className="flex flex-col items-center justify-center space-y-6 pt-10 pb-8">
            {/* Success Icon with Animation */}
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-green-50 rounded-full flex items-center justify-center shadow-md">
                <CheckCircle className="w-12 h-12 text-green-600 animate-in zoom-in duration-300" />
              </div>
              <div className="absolute inset-0 bg-green-200 rounded-full animate-ping opacity-20"></div>
            </div>

            {/* Success Message */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-green-600">
                Location Updated Successfully!
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base px-4">
                The location has been assigned and saved to the system
              </p>
            </div>

            {/* Invoice Info */}
            {invoiceNumber && (
              <div className="w-full bg-muted/50 rounded-lg p-4 border">
                <p className="text-sm text-muted-foreground text-center">
                  Invoice: <span className="font-semibold text-foreground">{invoiceNumber}</span>
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 w-full pt-4">
              <Button
                onClick={() => setLaborAssignmentOpen(true)}
                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
              >
                <Users className="h-4 w-4 mr-2" />
                Assign Labors
              </Button>
              <Button
                onClick={() => router.push('/dashboard')}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                <Home className="h-4 w-4 mr-2" />
                Go to Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSubmissionSuccess(false);
                  setInvoiceDetails(null);
                  setItems([]);
                  setInvoiceNumber('');
                }}
                className="flex-1"
              >
                <MapPin className="h-4 w-4 mr-2" />
                Assign Another
              </Button>
            </div>
          </CardContent>
      </Card>

      {/* Labor Assignment Dialog */}
      {assignedLocationData && (
        <LaborAssignmentDialog
          open={laborAssignmentOpen}
          onOpenChange={setLaborAssignmentOpen}
          operationType="assign_location"
          operationId={assignedLocationData.locationId}
          operationRef={assignedLocationData.invoiceNumber || `Location-${assignedLocationData.locationId}`}
          totalBoxes={assignedLocationData.totalBoxes}
          onSuccess={() => {
            setLaborAssignmentOpen(false);
            toast.success('Labors assigned successfully');
          }}
        />
      )}
    </div>
  );
}

  // Search Screen
  if (!invoiceDetails) {
    return (
      <div className="space-y-6 p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('Add/EditLocation')}</h1>
            <p className="text-muted-foreground mt-1">Search by invoice or select from recent entries</p>
          </div>
        </div>

        {/* Search Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search by Invoice Number
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  id="invoiceNumber"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e?.target?.value)}
                  placeholder={t('enterInvoiceNumber')}
                  onFocus={() => { if (!invoiceNumber) setInvoiceNumber('INV-'); }}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="h-10"
                />
              </div>
              <Button onClick={handleSearch} disabled={isLoading || !invoiceNumber.trim()} className="h-10">
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
              {invoiceNumber && (
                <Button variant="outline" onClick={handleResetSearch} className="h-10">
                  Reset
                </Button>
              )}
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{t(error)}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Inward Entries Table */}
        <InwardEntriesTable
          limit={5}
          showTitle={true}
          onInvoiceSelect={(invoice) => {
            setInvoiceNumber(invoice);
            handleSearchWithInvoice(invoice);
          }}
        />
      </div>
    );
  }

  // Main Application Screen
  return (
    <div className="space-y-6">
      {/* Success Toast */}
      {showToast && (
        <div className="fixed top-4 left-4 right-4 sm:left-1/2 sm:transform sm:-translate-x-1/2 z-50 bg-white text-black px-4 sm:px-6 py-3 sm:py-4 rounded-lg shadow-lg max-w-sm sm:max-w-md border border-green-200">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-900">
                  {t('Location Updated Successfully')}
                </p>
                <button
                  onClick={() => setShowToast(false)}
                  className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-1 text-xs sm:text-sm text-gray-600">
                {toastMessage.split(t('successLocationSaved') + ' ')[1]}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Back Button and Title */}
      <div className="flex items-center space-x-4">
        <Button variant="outline" size="icon" onClick={() => setInvoiceDetails(null)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{t('assignLocationTitle')}</h1>
        </div>
      </div>
      {/* Invoice Details Card */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-semibold">{invoiceDetails?.farmerName}</p>
              <p className="text-sm text-gray-500">{t('mobile')}: {invoiceDetails?.mobileNo}</p>
              <p className="text-sm text-gray-500">{t('date')}: {invoiceDetails?.date ? new Date(invoiceDetails?.date).toLocaleDateString() : ''}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">{t('invoiceNumber')}: {invoiceNumber}</p>
              <p className="text-sm text-gray-500">{t('totalItems')}: {items?.length || 0}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {items?.map((item) => (
            <Card key={item?.id} className="overflow-hidden">
              <CardHeader className="bg-gray-50 p-4">
                <div className="flex justify-between items-center">
                  <p className="font-bold text-lg">{item?.marking}</p>
                  <Button size="sm" variant="outline" onClick={() => openDialog(item)}>
                    <Edit className="h-4 w-4 mr-2" />
                    {t('Add/EditLocation')}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">{t('quantity')}</p>
                  <p className="font-medium">{item?.quantity}</p>
                </div>
                <div>
                  <p className="text-gray-500">{t('weightPerQty')}</p>
                  <p className="font-medium">{item?.weightPerUnit} kg/Qty</p>
                </div>
                <div>
                  <p className="text-gray-500">{t('totalWeight')}</p>
                  <p className="font-medium">{item?.totalWeight} kg</p>
                </div>
                <div>
                  <p className="text-gray-500">{t('note')}</p>
                  <p className="font-medium">{item?.note || '-'}</p>
                </div>
                <div className="col-span-2 md:col-span-4">
                  <p className={`font-medium ${item?.inwardLocation ? 'text-green-600' : 'text-orange-500'}`}>{formatLocation(item?.inwardLocation ?? null)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
        <CardFooter className="flex justify-end space-x-2">
          <Button variant="outline" onClick={handleReview}>
            <Eye className="h-4 w-4 mr-2" />
            {t('review')}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-cyan-600 hover:bg-cyan-700">
            {isSubmitting ? t('submitting') : t('confirmSubmit')}
          </Button>
        </CardFooter>
      </Card>
      {/* Location Assignment Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t('Add/Edit Location For')} {selectedItem?.marking}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              {/* Item Details Editing */}
              <div className="p-3 rounded bg-gray-50 border space-y-3">
                <div>
                  <Label className="font-medium">{t('marking')}:</Label>
                  <Input value={editMarking} onChange={e => setEditMarking(e?.target?.value)} className="mt-1" />
                </div>
                <div>
                  <Label className="font-medium">{t('quantity')}:</Label>
                  <Input type="number" min="1" value={editQuantity} onChange={e => setEditQuantity(e?.target?.value)} className="mt-1" />
                </div>
                <div>
                  <Label className="font-medium">{t('weightPerQty')}:</Label>
                  <Input type="number" min="0" step="0.1" value={editWeightPerQty} onChange={e => setEditWeightPerQty(e?.target?.value)} className="mt-1" />
                </div>
                <div>
                  <Label className="font-medium">{t('totalWeight')}:</Label>
                  <p className="text-sm text-gray-600 mt-1">{(Number(editQuantity) * Number(editWeightPerQty)).toFixed(2)} kg</p>
                </div>
              </div>
              {/* Location Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="floor">{t('floor')}</Label>
                  <Select value={locationFormData.floor} onValueChange={value => handleFormChange('floor', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('Select Floor')} />
                    </SelectTrigger>
                    <SelectContent>
                      {activeWarehouse?.chambers ? (
                        (Array.from(new Set(activeWarehouse.chambers.map((c: any) => String(c.floor)))) as string[])
                          .sort()
                          .map((floor) => (
                            <SelectItem key={floor} value={floor}>Floor {floor}</SelectItem>
                          ))
                      ) : (
                        dynamicOptions?.floors?.map((floor: string) => (
                          <SelectItem key={floor} value={floor}>{floor}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="chamber">{t('chamber')}</Label>
                  <Select 
                    value={locationFormData.chamber} 
                    onValueChange={value => handleFormChange('chamber', value)}
                    disabled={!locationFormData.floor}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('Select Chamber')} />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableChambers(locationFormData?.floor)?.map((chamber: string) => (
                        <SelectItem key={chamber} value={chamber}>{chamber}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="row">{t('row')}</Label>
                  <Select 
                    value={locationFormData.row} 
                    onValueChange={value => handleFormChange('row', value)}
                    disabled={!locationFormData.chamber}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('Select Row')} />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableRows(locationFormData?.chamber)?.map(row => (
                        <SelectItem key={row} value={row}>Row {row}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="column">{t('column')}</Label>
                  <Select 
                    value={locationFormData.column} 
                    onValueChange={value => handleFormChange('column', value)}
                    disabled={!locationFormData.chamber}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('Select Column')} />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableColumns(locationFormData?.chamber)?.map(column => (
                        <SelectItem key={column} value={column}>Column {column}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {/* Location Preview */}
              {locationFormData.floor && locationFormData.chamber && locationFormData.row && locationFormData.column && (
                <div className="p-2 bg-blue-50 rounded border">
                  <p className="text-sm font-medium">{t('Selected Location')}: {formatLocation(locationFormData)}</p>
                </div>
              )}
              {/* Error Display */}
              {dialogError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {dialogError === 'locationOccupiedMessage' 
                      ? t('locationOccupiedMessage', {
                          floor: locationFormData.floor,
                          chamber: locationFormData.chamber,
                          row: locationFormData.row,
                          column: locationFormData.column
                        })
                      : t(dialogError)
                    }
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
          <DialogFooter className="flex flex-row justify-between gap-2">
            {selectedItem?.inwardLocation && (
              <Button variant="outline" onClick={handleRemoveLocation} className="flex-1 sm:flex-none">
                <Trash2 className="h-4 w-4 mr-2" />
                {t('Remove')}
              </Button>
            )}
            <div className="flex flex-row gap-2 flex-1 sm:flex-none">
              <DialogClose asChild>
                <Button variant="outline" className="flex-1 sm:flex-none">{t('cancel')}</Button>
              </DialogClose>
              <Button onClick={handleSaveLocation} className="bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 flex-1 sm:flex-none">
                <Save className="h-4 w-4 mr-2" />
                {t('Save Location')}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('Review Location Assignments')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* Invoice Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">{t('invoiceDetails')}</h3>
              <p className="text-sm"><strong>{t('farmer')}:</strong> {invoiceDetails?.farmerName}</p>
              <p className="text-sm"><strong>{t('mobile')}:</strong> {invoiceDetails?.mobileNo}</p>
              <p className="text-sm"><strong>{t('date')}:</strong> {invoiceDetails?.date}</p>
              <p className="text-sm"><strong>{t('invoiceNo')}:</strong> {invoiceNumber}</p>
            </div>

            {/* Items with Locations */}
            {getItemsWithLocations()?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 text-green-600">{t('itemsWithAssignedLocations')} ({getItemsWithLocations()?.length || 0})</h3>
                <div className="space-y-3">
                  {getItemsWithLocations()?.map((item) => (
                    <div key={item?.id} className="border rounded-lg p-3 bg-white-50">
                      {editingItemInReview === item?.id ? (
                        // Edit mode
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-sm font-medium">{t('marking')}</Label>
                              <Input
                                value={editMarking}
                                onChange={e => setEditMarking(e?.target?.value)}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-medium">{t('quantity')}</Label>
                              <Input
                                type="number"
                                min="1"
                                value={editQuantity}
                                onChange={e => setEditQuantity(e?.target?.value)}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-medium">{t('weightPerQty')}:</Label>
                              <Input
                                type="number"
                                min="0"
                                value={editWeightPerQty}
                                onChange={e => setEditWeightPerQty(e?.target?.value)}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label className="text-sm font-medium">{t('totalWeight')}</Label>
                              <Input
                                value={`${(Number(editQuantity) * Number(editWeightPerQty)).toFixed(2)} kg`}
                                disabled
                                className="mt-1 bg-gray-100"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-4 gap-2">
                            <div>
                              <Label className="text-sm font-medium">{t('floor')}</Label>
                              <Select value={locationFormData.floor} onValueChange={(v) => handleFormChange('floor', v)}>
                                <SelectTrigger className="mt-1">
                                  <SelectValue placeholder={t('floor')} />
                                </SelectTrigger>
                                <SelectContent>
                                  {dynamicOptions?.floors?.map((f: string) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-sm font-medium">{t('chamber')}</Label>
                              <Select value={locationFormData.chamber} onValueChange={(v) => handleFormChange('chamber', v)}>
                                <SelectTrigger className="mt-1">
                                  <SelectValue placeholder={t('chamber')} />
                                </SelectTrigger>
                                <SelectContent>
                                                                     {getAvailableChambers(locationFormData?.floor)?.map((c: string) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-sm font-medium">{t('row')}</Label>
                              <Select value={locationFormData.row} onValueChange={(v) => handleFormChange('row', v)}>
                                <SelectTrigger className="mt-1">
                                  <SelectValue placeholder={t('row')} />
                                </SelectTrigger>
                                <SelectContent>
                                  {getAvailableRows(locationFormData?.chamber)?.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className="text-sm font-medium">{t('column')}</Label>
                              <Select value={locationFormData.column} onValueChange={(v) => handleFormChange('column', v)}>
                                <SelectTrigger className="mt-1">
                                  <SelectValue placeholder={t('column')} />
                                </SelectTrigger>
                                <SelectContent>
                                  {getAvailableColumns(locationFormData?.chamber)?.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button size="sm" variant="outline" onClick={handleCancelEditInReview}>
                              {t('cancel')}
                            </Button>
                            <Button size="sm" onClick={handleSaveInReview}>
                              <Save className="h-3 w-3 mr-1" />
                              {t('save')}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        // View mode
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{item?.marking}</h4>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-green-600">
                                {formatLocation(item?.inwardLocation ?? null)}
                              </span>
                              <Button size="sm" variant="outline" onClick={() => handleEditInReview(item)}>
                                <Edit className="h-3 w-3 mr-1" />
                                {t('edit')}
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleRemoveLocationInReview(item?.id)}>
                                <Trash2 className="h-3 w-3 mr-1" />
                                {t('remove')}
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600">
                            <span>{t('qty')}: {item?.quantity}</span>
                            <span>{t('weightPerQty')}: {item?.weightPerUnit} kg</span>
                            <span>{t('total')}: {item?.totalWeight} kg</span>
                            <span>{t('note')}: {item?.note}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Items without Locations */}
            {getItemsWithoutLocations()?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 text-orange-600">{t('itemsWithoutAssignedLocations')} ({getItemsWithoutLocations()?.length || 0})</h3>
                <div className="space-y-3">
                                     {getItemsWithoutLocations()?.map((item) => (
                     <div key={item?.id} className="border rounded-lg p-3 bg-orange-50">
                       {editingItemInReview === item?.id ? (
                         // Edit mode
                         <div className="space-y-3">
                           <div className="grid grid-cols-2 gap-3">
                             <div>
                               <Label className="text-sm font-medium">{t('marking')}</Label>
                               <Input
                                 value={editMarking}
                                 onChange={e => setEditMarking(e?.target?.value)}
                                 className="mt-1"
                               />
                             </div>
                             <div>
                               <Label className="text-sm font-medium">{t('quantity')}</Label>
                               <Input
                                 type="number"
                                 min="1"
                                 value={editQuantity}
                                 onChange={e => setEditQuantity(e?.target?.value)}
                                 className="mt-1"
                               />
                             </div>
                             <div>
                               <Label className="text-sm font-medium">{t('weightPerQty')}:</Label>
                               <Input
                                 type="number"
                                 min="0"
                                 value={editWeightPerQty}
                                 onChange={e => setEditWeightPerQty(e?.target?.value)}
                                 className="mt-1"
                               />
                             </div>
                             <div>
                               <Label className="text-sm font-medium">{t('totalWeight')}</Label>
                               <Input
                                 value={`${(Number(editQuantity) * Number(editWeightPerQty)).toFixed(2)} kg`}
                                 disabled
                                 className="mt-1 bg-gray-100"
                               />
                             </div>
                           </div>
                           <div className="grid grid-cols-4 gap-2">
                             <div>
                               <Label className="text-sm font-medium">{t('floor')}</Label>
                               <Select value={locationFormData.floor} onValueChange={(v) => handleFormChange('floor', v)}>
                                 <SelectTrigger className="mt-1">
                                   <SelectValue placeholder={t('floor')} />
                                 </SelectTrigger>
                                                                 <SelectContent>
                                  {dynamicOptions?.floors?.map((f: string) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                                </SelectContent>
                               </Select>
                             </div>
                             <div>
                               <Label className="text-sm font-medium">{t('chamber')}</Label>
                               <Select value={locationFormData.chamber} onValueChange={(v) => handleFormChange('chamber', v)}>
                                 <SelectTrigger className="mt-1">
                                   <SelectValue placeholder={t('chamber')} />
                                 </SelectTrigger>
                                 <SelectContent>
                                   {getAvailableChambers(locationFormData?.floor)?.map((c: string) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                 </SelectContent>
                               </Select>
                             </div>
                             <div>
                               <Label className="text-sm font-medium">{t('row')}</Label>
                               <Select value={locationFormData.row} onValueChange={(v) => handleFormChange('row', v)}>
                                 <SelectTrigger className="mt-1">
                                   <SelectValue placeholder={t('row')} />
                                 </SelectTrigger>
                                 <SelectContent>
                                   {getAvailableRows(locationFormData?.chamber)?.map((r: string) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                 </SelectContent>
                               </Select>
                             </div>
                             <div>
                               <Label className="text-sm font-medium">{t('column')}</Label>
                               <Select value={locationFormData.column} onValueChange={(v) => handleFormChange('column', v)}>
                                 <SelectTrigger className="mt-1">
                                   <SelectValue placeholder={t('column')} />
                                 </SelectTrigger>
                                 <SelectContent>
                                   {getAvailableColumns(locationFormData?.chamber)?.map((c: string) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                 </SelectContent>
                               </Select>
                             </div>
                           </div>
                          <div className="flex justify-end space-x-2">
                            <Button size="sm" variant="outline" onClick={handleCancelEditInReview}>
                              {t('cancel')}
                            </Button>
                            <Button size="sm" onClick={handleSaveInReview}>
                              <Save className="h-3 w-3 mr-1" />
                              {t('save')}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        // View mode
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{item?.marking}</h4>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-orange-600">
                                {t('notAssigned')}
                              </span>
                              <Button size="sm" variant="outline" onClick={() => handleEditInReview(item)}>
                                <Edit className="h-3 w-3 mr-1" />
                                {t('edit')}
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600">
                            <span>{t('qty')}: {item?.quantity}</span>
                            <span>{t('weightPerQty')}: {item?.weightPerUnit} kg</span>
                            <span>{t('total')}: {item?.totalWeight} kg</span>
                            <span>{t('note')}: {item?.note}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">{t('summary')}</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>{t('totalItems')}:</strong> {items?.length || 0}</p>
                  <p><strong>{t('itemsWithLocations')}:</strong> {getItemsWithLocations()?.length || 0}</p>
                  <p><strong>{t('itemsWithoutLocations')}:</strong> {getItemsWithoutLocations()?.length || 0}</p>
                </div>
                <div>
                  <p><strong>{t('totalWeight')}:</strong> {items?.reduce((sum, item) => sum + (item?.totalWeight || 0), 0) || 0} kg</p>
                  <p><strong>{t('totalQuantity')}:</strong> {items?.reduce((sum, item) => sum + (item?.quantity || 0), 0) || 0}</p>
                </div>
              </div>
            </div>

            {error && <p className="text-sm font-medium text-destructive">{t(error)}</p>}
          </div>
          <DialogFooter className="flex flex-row justify-between gap-2">
            <DialogClose asChild>
              <Button type="button" variant="secondary" className="flex-1 sm:flex-none">{t('closeReview')}</Button>
            </DialogClose>
            <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-cyan-600 hover:bg-cyan-700 flex-1 sm:flex-none">
              {isSubmitting ? t('submitting') : t('confirmSubmit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}