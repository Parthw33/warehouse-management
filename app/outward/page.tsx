'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Plus, Trash2, Package, Truck, User, FileText, CheckCircle } from 'lucide-react';
import { getDealers, createDealer, searchDealers } from '@/app/actions/dealerActions';
import { getAvailableInwardItems, createOutwardEntry } from '@/app/actions/outwardActions';
import { LaborAssignmentDialog } from '@/components/labor/LaborAssignmentDialog';
import { OutwardReceipt } from './components/OutwardReceipt';

interface Dealer {
  id: string;
  name: string;
  mobile: string;
  address?: string | null;
  gst?: string | null;
  email?: string | null;
}

interface InwardEntry {
  id: string;
  invoiceNumber: string;
  customerName: string;
  inwardDate: Date;
  items: InwardItem[];
}

interface InwardItem {
  id: string;
  marking: string;
  type: string;
  quantity: number;
  weightPerUnit: number;
  totalWeight: number;
  availableQuantity: number;
  totalQuantity: number;
  outwardQuantity: number;
  hasLocation: boolean;
  inwardEntryId: string;
}

interface SelectedItem {
  inwardItemId: string;
  marking: string;
  type: string;
  availableQuantity: number;
  selectedQuantity: number;
  weightPerBox: number;
  inwardInvoice: string;
}

export default function OutwardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [inwardEntries, setInwardEntries] = useState<InwardEntry[]>([]);
  const [selectedDealer, setSelectedDealer] = useState<string>('');
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);

  // Form fields
  const [outwardDate, setOutwardDate] = useState(new Date().toISOString().slice(0, 10));
  const [deliveredBy, setDeliveredBy] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverMobile, setDriverMobile] = useState('');
  const [remarks, setRemarks] = useState('');

  // Dialogs
  const [dealerDialogOpen, setDealerDialogOpen] = useState(false);
  const [itemSelectionOpen, setItemSelectionOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [createdOutwardId, setCreatedOutwardId] = useState<string | null>(null);
  const [createdReceiptNumber, setCreatedReceiptNumber] = useState<string | null>(null);
  const [laborAssignmentOpen, setLaborAssignmentOpen] = useState(false);

  // Search and Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFromDate, setFilterFromDate] = useState('');
  const [filterToDate, setFilterToDate] = useState('');

  // New dealer form
  const [newDealer, setNewDealer] = useState({
    name: '',
    mobile: '',
    address: '',
    gst: '',
    email: '',
  });

  useEffect(() => {
    loadDealers();
    loadInwardEntries();
  }, []);

  const loadDealers = async () => {
    const result = await getDealers();
    if (result.success && result.dealers) {
      setDealers(result.dealers);
    }
  };

  const loadInwardEntries = async () => {
    setLoading(true);
    const result = await getAvailableInwardItems();
    if (result.success && result.entries) {
      setInwardEntries(result.entries);
    }
    setLoading(false);
  };

  const handleCreateDealer = async () => {
    if (!newDealer.name || !newDealer.mobile) {
      toast.error('Name and mobile are required');
      return;
    }

    const result = await createDealer(newDealer);
    if (result.success && result.dealer) {
      toast.success('Dealer created successfully');
      setDealers([...dealers, result.dealer]);
      setSelectedDealer(result.dealer.id);
      setDealerDialogOpen(false);
      setNewDealer({ name: '', mobile: '', address: '', gst: '', email: '' });
    } else {
      toast.error(result.error || 'Failed to create dealer');
    }
  };

  const handleAddItem = (item: InwardItem, inwardInvoice: string) => {
    const existing = selectedItems.find((si) => si.inwardItemId === item.id);
    if (existing) {
      toast.error('Item already added');
      return;
    }

    setSelectedItems([
      ...selectedItems,
      {
        inwardItemId: item.id,
        marking: item.marking,
        type: item.type,
        availableQuantity: item.availableQuantity,
        selectedQuantity: 1,
        weightPerBox: item.weightPerUnit,
        inwardInvoice,
      },
    ]);
    toast.success(`${item.marking} added`);
  };

  const updateItemQuantity = (inwardItemId: string, quantity: number) => {
    setSelectedItems(
      selectedItems.map((item) =>
        item.inwardItemId === inwardItemId
          ? { ...item, selectedQuantity: Math.max(1, Math.min(quantity, item.availableQuantity)) }
          : item
      )
    );
  };

  const removeItem = (inwardItemId: string) => {
    setSelectedItems(selectedItems.filter((item) => item.inwardItemId !== inwardItemId));
  };

  const calculateTotals = () => {
    const totalBoxes = selectedItems.reduce((sum, item) => sum + item.selectedQuantity, 0);
    const totalWeight = selectedItems.reduce(
      (sum, item) => sum + item.selectedQuantity * item.weightPerBox,
      0
    );
    return { totalBoxes, totalWeight };
  };

  const handleSubmit = async () => {
    if (!selectedDealer) {
      toast.error('Please select a dealer');
      return;
    }

    if (selectedItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    const dealer = dealers.find((d) => d.id === selectedDealer);
    if (!dealer) {
      toast.error('Dealer not found');
      return;
    }

    setSubmitting(true);

    const result = await createOutwardEntry({
      dealerId: selectedDealer,
      dealerName: dealer.name,
      outwardDate,
      deliveredBy: deliveredBy || undefined,
      vehicleNumber: vehicleNumber || undefined,
      driverName: driverName || undefined,
      driverMobile: driverMobile || undefined,
      remarks: remarks || undefined,
      items: selectedItems.map((item) => ({
        inwardItemId: item.inwardItemId,
        quantity: item.selectedQuantity,
        marking: item.marking,
        type: item.type,
        weightPerBox: item.weightPerBox,
      })),
    });

    setSubmitting(false);

    if (result.success && result.outwardEntry) {
      toast.success('Outward entry created successfully!');
      setCreatedOutwardId(result.outwardEntry.id);
      setCreatedReceiptNumber(result.outwardEntry.receiptNumber);
      setSuccessDialogOpen(true);

      // Open labor assignment after a short delay
      setTimeout(() => {
        setLaborAssignmentOpen(true);
      }, 500);
    } else {
      toast.error(result.error || 'Failed to create outward entry');
    }
  };

  const handleReset = () => {
    setSelectedDealer('');
    setSelectedItems([]);
    setOutwardDate(new Date().toISOString().slice(0, 10));
    setDeliveredBy('');
    setVehicleNumber('');
    setDriverName('');
    setDriverMobile('');
    setRemarks('');
    setSuccessDialogOpen(false);
    setCreatedOutwardId(null);
    setCreatedReceiptNumber(null);
    loadInwardEntries();
  };

  const selectedDealerObj = dealers.find((d) => d.id === selectedDealer);
  const { totalBoxes, totalWeight } = calculateTotals();

  // Filter inward entries based on search and date
  const filteredInwardEntries = inwardEntries.filter((entry) => {
    // Search filter
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      entry.invoiceNumber.toLowerCase().includes(searchLower) ||
      entry.customerName.toLowerCase().includes(searchLower) ||
      entry.items.some(
        (item) =>
          item.marking.toLowerCase().includes(searchLower) ||
          item.type.toLowerCase().includes(searchLower)
      );

    // Date filter
    const entryDate = new Date(entry.inwardDate);
    const fromDate = filterFromDate ? new Date(filterFromDate) : null;
    const toDate = filterToDate ? new Date(filterToDate) : null;

    const matchesFromDate = !fromDate || entryDate >= fromDate;
    const matchesToDate = !toDate || entryDate <= toDate;

    return matchesSearch && matchesFromDate && matchesToDate;
  });

  if (successDialogOpen && createdReceiptNumber) {
    return (
      <div className="container mx-auto p-6">
        <OutwardReceipt receiptNumber={createdReceiptNumber} onClose={handleReset} />

        {/* Labor Assignment Dialog */}
        {createdOutwardId && createdReceiptNumber && (
          <LaborAssignmentDialog
            open={laborAssignmentOpen}
            onOpenChange={setLaborAssignmentOpen}
            operationType="outward"
            operationId={createdOutwardId}
            operationRef={createdReceiptNumber}
            totalBoxes={totalBoxes}
            required={false}
            onSuccess={() => {
              toast.success('Labors assigned successfully');
              setLaborAssignmentOpen(false);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 max-w-7xl">
      <div className="mb-4 md:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Outward Entry</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">Create dispatch/delivery record</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Left Column - Form */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          {/* Dealer Selection */}
          <Card>
            <CardHeader className="p-4 md:p-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <User className="h-4 w-4 sm:h-5 sm:w-5" />
                Dealer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div className="md:col-span-2">
                  <Label className="text-sm">Select Dealer *</Label>
                  <div className="flex flex-col sm:flex-row gap-2 mt-1">
                    <Select value={selectedDealer} onValueChange={setSelectedDealer}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose dealer..." />
                      </SelectTrigger>
                      <SelectContent>
                        {dealers.map((dealer) => (
                          <SelectItem key={dealer.id} value={dealer.id}>
                            {dealer.name} - {dealer.mobile}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      onClick={() => setDealerDialogOpen(true)}
                      className="flex-shrink-0 w-full sm:w-auto"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      New
                    </Button>
                  </div>
                </div>

                {selectedDealerObj && (
                  <div className="md:col-span-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                      <div>
                        <span className="font-medium">Mobile:</span> {selectedDealerObj.mobile}
                      </div>
                      {selectedDealerObj.gst && (
                        <div>
                          <span className="font-medium">GST:</span> {selectedDealerObj.gst}
                        </div>
                      )}
                      {selectedDealerObj.address && (
                        <div className="sm:col-span-2">
                          <span className="font-medium">Address:</span> {selectedDealerObj.address}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="md:col-span-2">
                  <Label className="text-sm">Outward Date *</Label>
                  <Input
                    type="date"
                    value={outwardDate}
                    onChange={(e) => setOutwardDate(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Details */}
          <Card>
            <CardHeader className="p-4 md:p-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Truck className="h-4 w-4 sm:h-5 sm:w-5" />
                Delivery Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <Label className="text-sm">Delivered By</Label>
                  <Input
                    placeholder="Person or company name"
                    value={deliveredBy}
                    onChange={(e) => setDeliveredBy(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm">Vehicle Number</Label>
                  <Input
                    placeholder="MH12AB1234"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm">Driver Name</Label>
                  <Input
                    placeholder="Driver's name"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm">Driver Mobile</Label>
                  <Input
                    placeholder="10-digit mobile"
                    value={driverMobile}
                    onChange={(e) => setDriverMobile(e.target.value)}
                    maxLength={10}
                    className="mt-1"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-sm">Remarks</Label>
                  <Textarea
                    placeholder="Additional notes..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={2}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Selected Items */}
          <Card>
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 md:p-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Package className="h-4 w-4 sm:h-5 sm:w-5" />
                Selected Items ({selectedItems.length})
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setItemSelectionOpen(true)}
                className="w-full sm:w-auto"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Items
              </Button>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
              {selectedItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm sm:text-base">
                    No items selected. Click "Add Items" to begin.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Desktop View */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Marking</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Inward Invoice</TableHead>
                          <TableHead>Available</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>Weight/Box</TableHead>
                          <TableHead>Total Weight</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedItems.map((item) => (
                          <TableRow key={item.inwardItemId}>
                            <TableCell className="font-medium">{item.marking}</TableCell>
                            <TableCell>{item.type}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {item.inwardInvoice}
                            </TableCell>
                            <TableCell>{item.availableQuantity}</TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                min={1}
                                max={item.availableQuantity}
                                value={item.selectedQuantity}
                                onChange={(e) =>
                                  updateItemQuantity(
                                    item.inwardItemId,
                                    Number.parseInt(e.target.value, 10)
                                  )
                                }
                                className="w-20"
                              />
                            </TableCell>
                            <TableCell>{item.weightPerBox} kg</TableCell>
                            <TableCell>
                              {(item.selectedQuantity * item.weightPerBox).toFixed(2)} kg
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeItem(item.inwardItemId)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile View */}
                  <div className="md:hidden space-y-3">
                    {selectedItems.map((item) => (
                      <Card key={item.inwardItemId}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <div className="font-medium">{item.marking}</div>
                              <div className="text-sm text-muted-foreground">{item.type}</div>
                              <div className="text-xs text-muted-foreground mt-1">
                                Inward: {item.inwardInvoice}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.inwardItemId)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">Available:</span>{' '}
                              {item.availableQuantity}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Weight/Box:</span>{' '}
                              {item.weightPerBox} kg
                            </div>
                            <div className="col-span-2">
                              <Label className="text-xs">Quantity</Label>
                              <Input
                                type="number"
                                min={1}
                                max={item.availableQuantity}
                                value={item.selectedQuantity}
                                onChange={(e) =>
                                  updateItemQuantity(
                                    item.inwardItemId,
                                    Number.parseInt(e.target.value, 10)
                                  )
                                }
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Summary */}
        <div className="space-y-4 md:space-y-6">
          <Card className="lg:sticky lg:top-6">
            <CardHeader className="p-4 md:p-6">
              <CardTitle className="text-base sm:text-lg">Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
              <div className="space-y-2 md:space-y-3">
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">Total Items:</span>
                  <span className="font-medium">{selectedItems.length}</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">Total Boxes:</span>
                  <span className="font-medium text-blue-600">{totalBoxes}</span>
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-muted-foreground">Total Weight:</span>
                  <span className="font-medium text-green-600">{totalWeight.toFixed(2)} kg</span>
                </div>
              </div>

              <div className="pt-3 md:pt-4 border-t space-y-2">
                <Button
                  className="w-full text-sm sm:text-base"
                  onClick={handleSubmit}
                  disabled={!selectedDealer || selectedItems.length === 0 || submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Create Outward Entry
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="w-full text-sm sm:text-base"
                  onClick={handleReset}
                  disabled={submitting}
                >
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* New Dealer Dialog */}
      <Dialog open={dealerDialogOpen} onOpenChange={setDealerDialogOpen}>
        <DialogContent className="max-w-md w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">Add New Dealer</DialogTitle>
            <DialogDescription className="text-sm">
              Enter dealer details to create a new entry
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 md:space-y-4">
            <div>
              <Label className="text-sm">Name *</Label>
              <Input
                placeholder="Dealer name"
                value={newDealer.name}
                onChange={(e) => setNewDealer({ ...newDealer, name: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-sm">Mobile *</Label>
              <Input
                placeholder="10-digit mobile"
                value={newDealer.mobile}
                onChange={(e) => setNewDealer({ ...newDealer, mobile: e.target.value })}
                maxLength={10}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-sm">Address</Label>
              <Textarea
                placeholder="Full address"
                value={newDealer.address}
                onChange={(e) => setNewDealer({ ...newDealer, address: e.target.value })}
                rows={2}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              <div>
                <Label className="text-sm">GST Number</Label>
                <Input
                  placeholder="GST number"
                  value={newDealer.gst}
                  onChange={(e) =>
                    setNewDealer({ ...newDealer, gst: e.target.value.toUpperCase() })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm">Email</Label>
                <Input
                  type="email"
                  placeholder="email@example.com"
                  value={newDealer.email}
                  onChange={(e) => setNewDealer({ ...newDealer, email: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setDealerDialogOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button onClick={handleCreateDealer} className="w-full sm:w-auto">
              Create Dealer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Item Selection Dialog */}
      <Dialog
        open={itemSelectionOpen}
        onOpenChange={(open) => {
          setItemSelectionOpen(open);
          if (!open) {
            // Clear filters when dialog closes
            setSearchTerm('');
            setFilterFromDate('');
            setFilterToDate('');
          }
        }}
      >
        <DialogContent className="max-w-4xl w-[95vw] sm:w-full max-h-[85vh] sm:max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">
              Select Items from Inward Entries
            </DialogTitle>
            <DialogDescription className="text-sm">
              Choose items that are available for outward dispatch
            </DialogDescription>
          </DialogHeader>

          {/* Search and Filter Section */}
          <div className="space-y-3 border-b pb-4">
            <div>
              <Label className="text-sm">Search</Label>
              <Input
                placeholder="Search by invoice, customer, marking, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">From Date</Label>
                <Input
                  type="date"
                  value={filterFromDate}
                  onChange={(e) => setFilterFromDate(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm">To Date</Label>
                <Input
                  type="date"
                  value={filterToDate}
                  onChange={(e) => setFilterToDate(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            {(searchTerm || filterFromDate || filterToDate) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setFilterFromDate('');
                  setFilterToDate('');
                }}
                className="w-full sm:w-auto"
              >
                Clear Filters
              </Button>
            )}
          </div>

          {loading && (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {!loading && inwardEntries.length === 0 && (
            <div className="text-center py-8 sm:py-12 text-muted-foreground">
              <Package className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm sm:text-base">No items available for outward</p>
            </div>
          )}

          {!loading && inwardEntries.length > 0 && filteredInwardEntries.length === 0 && (
            <div className="text-center py-8 sm:py-12 text-muted-foreground">
              <Package className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm sm:text-base">No items match your filters</p>
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setSearchTerm('');
                  setFilterFromDate('');
                  setFilterToDate('');
                }}
                className="mt-2"
              >
                Clear Filters
              </Button>
            </div>
          )}

          {!loading && filteredInwardEntries.length > 0 && (
            <div className="space-y-3 sm:space-y-4">
              {filteredInwardEntries.map((entry) => (
                <Card key={entry.id}>
                  <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm sm:text-base truncate">
                          {entry.invoiceNumber}
                        </div>
                        <div className="text-xs sm:text-sm text-muted-foreground truncate">
                          {entry.customerName} • {new Date(entry.inwardDate).toLocaleDateString()}
                        </div>
                      </div>
                      <Badge className="self-start sm:self-center flex-shrink-0 text-xs">
                        {entry.items.length} item(s)
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
                    <div className="space-y-2">
                      {entry.items.map((item) => {
                        const alreadySelected = selectedItems.some(
                          (si) => si.inwardItemId === item.id
                        );
                        return (
                          <div
                            key={item.id}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 rounded-lg border hover:bg-gray-50 gap-3"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm sm:text-base truncate">
                                {item.marking}
                              </div>
                              <div className="text-xs sm:text-sm text-muted-foreground">
                                {item.type} • {item.weightPerUnit} kg/box
                              </div>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
                              <div className="text-xs sm:text-sm text-left sm:text-right">
                                <div className="font-medium text-green-600">
                                  {item.availableQuantity} available
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  of {item.totalQuantity} total
                                </div>
                              </div>
                              <Button
                                size="sm"
                                onClick={() => handleAddItem(item, entry.invoiceNumber)}
                                disabled={alreadySelected}
                                className="flex-shrink-0 text-xs sm:text-sm"
                              >
                                {alreadySelected ? 'Added' : 'Add'}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setItemSelectionOpen(false)}
              className="w-full sm:w-auto"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
