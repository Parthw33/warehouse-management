'use client';
import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import English from '@/lib/i18n/form-translations/English';
import Hindi from '@/lib/i18n/form-translations/Hindi';
import Marathi from '@/lib/i18n/form-translations/Marathi';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ReviewOrderDialog } from '@/app/inward/components/ReviewOrderDialog';
import { Download, Printer } from 'lucide-react';
import { Combobox } from '@/components/ui/combobox';
import { downloadReceiptHtmlAsPdf } from '@/lib/html-to-pdf';

// Custom wrapper to hide the DialogTrigger button
const CustomReviewOrderDialog = ({
  open,
  onOpenChange,
  receiptData,
  cart,
  onSubmit,
  onEdit,
  translations,
  isSubmitting,
}: any) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg p-3 sm:p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b px-2 sm:px-4 pt-3 sm:pt-4 pb-2">
          <h3 className="text-base sm:text-lg font-bold text-gray-900">
            {translations?.reviewSampleOutwardReceipt || 'Review Sample Outward Receipt'}
          </h3>
        </div>
        <div className="px-2 sm:px-4 py-3">
          <div className="bg-blue-50 rounded-lg w-full p-3 sm:p-5 mb-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
              <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                <span className="font-bold">{translations?.receiptNoLabel || 'Receipt No.'}:</span>{' '}
                <span className="font-medium text-gray-900">{receiptData?.receiptNo}</span>
              </div>
              <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                <span className="font-bold">{translations?.traderNameLabel || 'Trader Name'}:</span>{' '}
                <span className="font-medium text-gray-900">{receiptData?.traderName}</span>
              </div>
              <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                <span className="font-bold">{translations?.addressLabel || 'Address'}:</span>{' '}
                <span className="font-medium text-gray-900">{receiptData?.address}</span>
              </div>
              <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                <span className="font-bold">
                  {translations?.destinationLabel || 'Destination'}:
                </span>{' '}
                <span className="font-medium text-gray-900">{receiptData?.destination}</span>
              </div>
              {receiptData?.vehicleNo && (
                <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                  <span className="font-bold">
                    {translations?.vehicleNoLabel || 'Vehicle No.'}:
                  </span>{' '}
                  <span className="font-medium text-gray-900">{receiptData?.vehicleNo}</span>
                </div>
              )}
              {receiptData?.poc && (
                <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                  <span className="font-bold">{translations?.pocLabel || 'POC'}:</span>{' '}
                  <span className="font-medium text-gray-900">{receiptData?.poc}</span>
                </div>
              )}
              {receiptData?.mobileNumber && (
                <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                  <span className="font-bold">{translations?.mobileLabel || 'Mobile'}:</span>{' '}
                  <span className="font-medium text-gray-900">{receiptData?.mobileNumber}</span>
                </div>
              )}
            </div>
          </div>
          <hr className="my-2 border-gray-200" />

          {/* Desktop Table View */}
          <div className="hidden sm:block rounded-lg border mb-3 w-full overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-50">
                <tr>
                  <th className="text-left p-2 text-xs sm:text-sm font-medium">
                    {translations?.itemType || 'Invoice'}
                  </th>
                  <th className="text-left p-2 text-xs sm:text-sm font-medium">
                    {translations?.marking || 'Marking'}
                  </th>
                  <th className="text-left p-2 text-xs sm:text-sm font-medium">
                    {translations?.qty || 'Qty'}
                  </th>
                  <th className="text-left p-2 text-xs sm:text-sm font-medium">
                    {translations?.wtPerQty || 'Wt/Qty'}
                  </th>
                  <th className="text-left p-2 text-xs sm:text-sm font-medium">
                    {translations?.totalWt || 'Total Wt'}
                  </th>
                  <th className="text-left p-2 text-xs sm:text-sm font-medium">
                    {translations?.note || 'Note'}
                  </th>
                  <th className="text-left p-2 text-xs sm:text-sm font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item: any, idx: number) => (
                  <tr key={idx} className="bg-white border-b">
                    <td className="p-2 text-xs sm:text-sm">{item?.type}</td>
                    <td className="p-2 text-xs sm:text-sm">{item?.marking}</td>
                    <td className="p-2 text-xs sm:text-sm">{item?.quantity}</td>
                    <td className="p-2 text-xs sm:text-sm">{item?.weight} kg/Q</td>
                    <td className="p-2 text-xs sm:text-sm">{item?.totalWeight} kg</td>
                    <td className="p-2 text-xs sm:text-sm">{item?.note}</td>
                    <td className="p-2 text-xs sm:text-sm">
                      <button
                        className="px-2 sm:px-3 py-1 text-xs border rounded hover:bg-gray-50"
                        onClick={() => {
                          onOpenChange(false);
                          setTimeout(() => onEdit(idx), 300);
                        }}
                      >
                        {translations?.edit || 'Edit'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="sm:hidden space-y-2 mb-3">
            {cart.map((item: any, idx: number) => (
              <div key={idx} className="bg-white border rounded-lg p-3">
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-700 text-xs">
                        {translations?.itemType || 'Invoice'}
                      </div>
                      <div className="text-gray-900 truncate">{item?.type}</div>
                    </div>
                    <button
                      className="px-2 py-1 text-xs border rounded hover:bg-gray-50 ml-2 flex-shrink-0"
                      onClick={() => {
                        onOpenChange(false);
                        setTimeout(() => onEdit(idx), 300);
                      }}
                    >
                      {translations?.edit || 'Edit'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                    <div>
                      <div className="text-gray-600 text-xs">
                        {translations?.marking || 'Marking'}
                      </div>
                      <div className="font-medium text-sm">{item?.marking}</div>
                    </div>
                    <div>
                      <div className="text-gray-600 text-xs">{translations?.qty || 'Qty'}</div>
                      <div className="font-medium text-sm">{item?.quantity}</div>
                    </div>
                    <div>
                      <div className="text-gray-600 text-xs">
                        {translations?.wtPerQty || 'Wt/Qty'}
                      </div>
                      <div className="font-medium text-sm">{item?.weight} kg/Q</div>
                    </div>
                    <div>
                      <div className="text-gray-600 text-xs">
                        {translations?.totalWt || 'Total Wt'}
                      </div>
                      <div className="font-medium text-sm text-blue-600">
                        {item?.totalWeight} kg
                      </div>
                    </div>
                  </div>

                  {item?.note && (
                    <div className="pt-2 border-t">
                      <div className="text-gray-600 text-xs">{translations?.note || 'Note'}</div>
                      <div className="text-gray-900 text-sm">{item?.note}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3 mt-4 sm:mt-6">
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 border rounded hover:bg-gray-50 w-full sm:w-auto text-sm sm:text-base"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              <X className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>{translations?.cancel || 'Cancel'}</span>
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 w-full sm:w-auto text-sm sm:text-base"
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onSubmit && typeof onSubmit === 'function') {
                  await onSubmit();
                }
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-3 w-3 sm:h-4 sm:w-4 text-white inline"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span className="text-xs sm:text-sm">
                    {translations?.submitting || 'Saving...'}
                  </span>
                </>
              ) : (
                <>
                  <Save className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="text-xs sm:text-sm">{translations?.submit || 'Submit'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface Invoice {
  invoiceNumber: string;
  customerName: string;
}

interface Marking {
  marking: string;
  quantity: number;
  sampleWeight: number;
}

interface Item {
  invoiceId: string;
  invoiceLabel: string;
  marking: string;
  boxesCount: string;
  sampleQty: string;
}

// Adapt the ItemForm interface to work with AddItemDialog
interface ItemForm {
  type: string;
  marking: string;
  quantity: string;
  weight: string;
  note: string;
}

interface DynamicFormItem {
  id: string;
  marking: string;
  quantity: string;
  weight: string;
  errors: {
    marking: string;
    quantity: string;
    weight: string;
  };
  stockInfo?: {
    availableBoxes: number;
    availableSampleWeight: number;
    sampleTaken: number;
  };
  qtyError?: string;
  weightError?: string;
}

const initialItem: Item = {
  invoiceId: '',
  invoiceLabel: '',
  marking: '',
  boxesCount: '',
  sampleQty: '',
};

const initialItemForm: ItemForm = {
  type: '',
  marking: '',
  quantity: '',
  weight: '',
  note: '',
};

export default function SampleOutwardPage() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations =
    preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;

  // Form fields
  const [receiptNo, setReceiptNo] = useState('Loading...');
  const [traderName, setTraderName] = useState('');
  const [address, setAddress] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [poc, setPoc] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [mobileError, setMobileError] = useState('');

  // Cart and dialog
  const [cart, setCart] = useState<Item[]>([]);
  const [itemForm, setItemForm] = useState<ItemForm>(initialItemForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [savedReceiptNo, setSavedReceiptNo] = useState<string>('');

  // Add state for invoice, marking, available quantity, and error
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [marking, setMarking] = useState<Marking | null>(null);
  const [availableQty, setAvailableQty] = useState<number | null>(null);
  const [qtyError, setQtyError] = useState('');
  const [markingOptions, setMarkingOptions] = useState<Marking[]>([]);
  const [invoiceOptions, setInvoiceOptions] = useState<Invoice[]>([]);
  const [weightError, setWeightError] = useState('');
  const [itemFormError, setItemFormError] = useState('');
  const [stockInfo, setStockInfo] = useState<{
    availableBoxes: number;
    availableSampleWeight: number;
    sampleTaken: number;
  } | null>(null);

  // Function to clear saved receipt number when starting a new receipt
  const clearSavedReceiptNo = () => {
    if (savedReceiptNo) {
      setSavedReceiptNo('');
    }
  };

  // Dynamic form state
  const [dynamicFormItems, setDynamicFormItems] = useState<DynamicFormItem[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Auto-generate receipt number
  const generateReceiptNumber = async () => {
    try {
      const response = await fetch('/api/sample/outbound?type=receipts');
      const result = await response.json();

      if (result?.success) {
        const existingReceipts = result?.data || [];
        let maxNumber = 0;

        existingReceipts.forEach((receipt: any) => {
          if (receipt?.receiptNo && receipt?.receiptNo?.startsWith('SO-')) {
            const number = parseInt(receipt?.receiptNo?.substring(3));
            if (!isNaN(number) && number > maxNumber) {
              maxNumber = number;
            }
          }
        });

        const nextNumber = maxNumber + 1;
        const newReceiptNo = `SO-${nextNumber.toString().padStart(3, '0')}`;
        setReceiptNo(newReceiptNo);
      } else {
        // Fallback to SO-001 if API fails
        setReceiptNo('SO-001');
      }
    } catch (error) {
      // Fallback to SO-001 if API fails
      setReceiptNo('SO-001');
    }
  };

  // Item types derive from invoices; labels below use translations?.X

  const itemTypes = invoiceOptions.map((opt) => opt?.invoiceNumber);

  // Generate receipt number immediately on component mount
  useEffect(() => {
    generateReceiptNumber();
  }, []);

  // Add or update item with aggregation
  const handleAddOrUpdateItem = () => {
    if (!invoice || !marking || !itemForm?.quantity || !itemForm?.weight) return;

    const newItem: Item = {
      invoiceId: invoice?.invoiceNumber,
      invoiceLabel: invoice?.invoiceNumber,
      marking: marking?.marking,
      boxesCount: itemForm?.quantity,
      sampleQty: itemForm?.weight,
    };

    if (editIndex !== null) {
      // Update existing item
      const updated = [...cart];
      updated[editIndex] = newItem;
      setCart(updated);
      setEditIndex(null);
    } else {
      // Check if item with same invoice and marking already exists
      const existingIndex = cart.findIndex(
        (item) => item?.invoiceId === newItem?.invoiceId && item?.marking === newItem?.marking
      );

      if (existingIndex !== -1) {
        // Aggregate with existing item - quantity gets aggregated, weight uses max
        const existingItem = cart[existingIndex];
        const updatedCart = [...cart];
        const maxWeight = Math.max(Number(existingItem.sampleQty), Number(newItem.sampleQty));
        updatedCart[existingIndex] = {
          ...existingItem,
          boxesCount: `${existingItem.boxesCount}+${newItem.boxesCount}`,
          sampleQty: maxWeight.toString(),
        };
        setCart(updatedCart);
      } else {
        // Add new item
        setCart([...cart, newItem]);
      }
    }
    setItemForm(initialItemForm);
    setDialogOpen(false);
  };

  // Edit item
  const handleEdit = (idx: number) => {
    const item = cart[idx];

    // Check if this is an aggregated item (contains '+' in quantities)
    const isAggregated = item?.boxesCount?.includes('+');

    // Find the invoice for this item
    const itemInvoice = invoiceOptions.find((inv) => inv?.invoiceNumber === item?.invoiceId);
    if (!itemInvoice) {
      toast({
        title: 'Error',
        description: 'Invoice not found for this item',
        variant: 'destructive',
      });
      return;
    }

    setSelectedInvoice(itemInvoice);

    if (isAggregated) {
      // For aggregated items, open in dynamic dialog with individual items
      const quantities = item?.boxesCount?.split('+')?.map((q) => q?.trim()) || [];

      // Create dynamic form items from the aggregated data
      // For weights, since we store the max value, we'll use that weight for all items
      // The user can modify individual weights as needed
      const newDynamicItems: DynamicFormItem[] = quantities.map((qty, index) => ({
        id: Math.random().toString(36).substr(2, 9),
        marking: item?.marking,
        quantity: qty,
        weight: item?.sampleQty, // Use the max weight for all items initially
        errors: { marking: '', quantity: '', weight: '' },
      }));

      setDynamicFormItems(newDynamicItems);
    } else {
      // For single items, also use the dynamic dialog with one item
      const singleItem: DynamicFormItem = {
        id: Math.random().toString(36).substr(2, 9),
        marking: item?.marking,
        quantity: item?.boxesCount,
        weight: item?.sampleQty,
        errors: { marking: '', quantity: '', weight: '' },
      };

      setDynamicFormItems([singleItem]);
    }

    setEditIndex(idx); // Keep track that we're editing this cart item
    setDialogOpen(true);
  };

  // Delete item
  const handleDelete = (idx: number) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  // Calculate totals with aggregation support
  const calculateTotal = (value: string) => {
    if (!value) return 0;
    return value?.split('+')?.reduce((sum, val) => sum + Number(val?.trim() || 0), 0) || 0;
  };

  // Totals
  const totalBoxes = cart.reduce((sum, r) => sum + calculateTotal(r?.boxesCount), 0);
  const totalWeight = cart.reduce((sum, r) => {
    const quantity = calculateTotal(r?.boxesCount);
    const weight = Number(r?.sampleQty);
    return sum + quantity * weight;
  }, 0);

  // Validate stock availability
  const validateStockAvailability = async () => {
    const stockValidationPromises = cart.map(async (item) => {
      const totalBoxesRequested = calculateTotal(item?.boxesCount);
      const sampleWeightPerBox = Number(item?.sampleQty);

      try {
        const response = await fetch(
          `/api/sample/outbound?type=stock-validation&invoiceNumber=${item?.invoiceId}&marking=${item?.marking}`
        );
        const result = await response.json();

        if (result.success) {
          const availableStock = result.data;
          // Only validate:
          // 1. Available boxes vs requested boxes
          // 2. Sample weight per box should match the inward weight per unit
          const boxesValid = totalBoxesRequested <= availableStock.availableBoxes;
          const weightValid = sampleWeightPerBox <= availableStock.availableSampleWeight;

          return {
            item,
            isValid: boxesValid && weightValid,
            availableBoxes: availableStock.availableBoxes,
            availableSampleWeight: availableStock.availableSampleWeight,
            requestedBoxes: totalBoxesRequested,
            requestedSampleWeight: sampleWeightPerBox,
            boxesValid,
            weightValid,
          };
        }
        return { item, isValid: false, error: 'Failed to fetch stock data' };
      } catch (error) {
        return { item, isValid: false, error: 'Network error' };
      }
    });

    return Promise.all(stockValidationPromises);
  };

  // Fetch invoices on mount
  useEffect(() => {
    fetch('/api/sample/outbound?type=invoices')
      .then((res) => res.json())
      .then((data) => setInvoiceOptions(data.data || []));
  }, []);

  // Fetch markings when invoice changes
  useEffect(() => {
    if (invoice) {
      fetch(`/api/sample/outbound?type=items&invoiceNumber=${invoice.invoiceNumber}`)
        .then((res) => res.json())
        .then((data) => setMarkingOptions(data.data || []));
      setMarking(null);
      setAvailableQty(null);
    }
  }, [invoice]);

  // Fetch markings when selectedInvoice changes (for dynamic form)
  useEffect(() => {
    if (selectedInvoice) {
      fetch(`/api/sample/outbound?type=items&invoiceNumber=${selectedInvoice.invoiceNumber}`)
        .then((res) => res.json())
        .then((data) => setMarkingOptions(data.data || []));
    }
  }, [selectedInvoice]);

  // Set available quantity when marking changes
  useEffect(() => {
    if (marking) {
      setAvailableQty(marking.quantity);
    } else {
      setAvailableQty(null);
    }
  }, [marking]);

  // Fetch stock information when marking changes
  useEffect(() => {
    if (invoice && marking) {
      fetch(
        `/api/sample/outbound?type=stock-validation&invoiceNumber=${invoice.invoiceNumber}&marking=${marking.marking}`
      )
        .then((res) => res.json())
        .then((result) => {
          if (result.success) {
            setStockInfo(result.data);
          } else {
            setStockInfo(null);
          }
        })
        .catch(() => setStockInfo(null));
    } else {
      setStockInfo(null);
    }
  }, [invoice, marking]);

  // Validate mobile number
  const validateMobileNumber = (number: string) => {
    const mobileRegex = /^\d{10}$/;
    if (number && !mobileRegex.test(number)) {
      setMobileError('Mobile number must be exactly 10 digits');
      return false;
    }
    setMobileError('');
    return true;
  };

  // Save receipt to database
  const handleSaveReceipt = async () => {
    // Check for missing fields
    const missingFields = [];
    if (!receiptNo) missingFields.push('Receipt No.');
    if (!traderName) missingFields.push('Trader Name');
    if (!address) missingFields.push('Address');
    if (!destination) missingFields.push('Destination');
    if (!vehicleNo) missingFields.push('Vehicle No.');
    if (cart.length === 0) missingFields.push('At least one item');

    if (missingFields.length > 0) {
      toast({
        title: translations?.validationError || 'Validation Error',
        description: `Please fill the following required fields: ${missingFields.join(', ')}`,
        variant: 'destructive',
      });
      return;
    }
    // Validate mobile number if provided
    if (mobileNumber && !validateMobileNumber(mobileNumber)) {
      toast({
        title: translations?.validationError || 'Validation Error',
        description: 'Please enter a valid 10-digit mobile number.',
        variant: 'destructive',
      });
      return;
    }

    // Validate stock availability
    const stockValidations = await validateStockAvailability();
    const invalidItems = stockValidations.filter((validation) => !validation.isValid);

    if (invalidItems.length > 0) {
      const errorMessages = invalidItems
        .map((validation) => {
          if (validation.error) {
            return `${validation.item.invoiceId} - ${validation.item.marking}: ${validation.error}`;
          }

          let errorParts = [];
          if (!validation.boxesValid) {
            errorParts.push(
              `Insufficient boxes. Available: ${validation.availableBoxes}, Requested: ${validation.requestedBoxes}`
            );
          }
          if (!validation.weightValid) {
            errorParts.push(
              `Invalid sample weight. Max allowed: ${validation.availableSampleWeight} per box, Requested: ${validation.requestedSampleWeight} per box`
            );
          }

          return `${validation.item.invoiceId} - ${validation.item.marking}: ${errorParts.join('. ')}`;
        })
        .join('\n');

      toast({
        title: translations?.validationError || 'Validation Error',
        description: errorMessages,
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const requestData = {
        receiptNo,
        traderName,
        address,
        destination,
        vehicleNo,
        poc,
        mobileNumber,
        items: cart.map((item) => ({
          invoiceId: item?.invoiceId,
          marking: item?.marking,
          quantity: calculateTotal(item?.boxesCount).toString(), // Convert to string for API
          sampleWeight: Number(item?.sampleQty).toString(), // Convert to string for API
          originalQuantity: item?.boxesCount, // Keep original format for display
          originalSampleWeight: item?.sampleQty, // Keep original format for display
        })),
      };

      const response = await fetch('/api/sample/outbound', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const result = await response.json();

      if (result?.success) {
        // Store the receipt data for download/print
        setReceiptData(result?.data);

        // Store the current receipt number before generating the next one
        setSavedReceiptNo(receiptNo);

        toast({
          title: translations?.success || 'Success',
          description: 'Sample Outward Receipt saved successfully!',
        });

        // Reset form and generate new receipt number
        setTraderName('');
        setAddress('');
        setDestination('');
        setVehicleNo('');
        setPoc('');
        setMobileNumber('');
        setMobileError('');
        setCart([]);
        setReviewOpen(false);
        setShowSuccessDialog(true);

        // Generate next receipt number for future use
        generateReceiptNumber();
      } else {
        toast({
          title: translations?.error || 'Error',
          description:
            result?.error || translations?.failedToSaveReceipt || 'Failed to save receipt',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: translations?.error || 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred while saving the receipt.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Mock functions for AddItemDialog compatibility
  const onResetForm = () => {
    setItemForm(initialItemForm);
    setInvoice(null);
    setMarking(null);
  };

  // Download receipt function
  const handleDownloadReceipt = async () => {
    try {
      // First save the receipt if it hasn't been saved yet
      if (!showSuccessDialog) {
        toast({
          title: translations?.info || 'Info',
          description:
            translations?.pleaseSaveBeforeDownloading ||
            'Please save the receipt first before downloading',
        });
        return;
      }

      // Get the saved receipt ID from the receipt data
      const response = await fetch('/api/receipt/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiptType: 'outward',
          receiptId: receiptData?.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate receipt');
      }

      const result = await response.json();

      if (result?.success) {
        // Render the same HTML used for printing into a PDF
        await downloadReceiptHtmlAsPdf(
          result?.receiptHTML,
          `Sample_Outward_Receipt_${savedReceiptNo}.pdf`
        );

        toast({
          title: translations?.success || 'Success',
          description: translations?.pdfDownloaded || 'PDF receipt downloaded successfully!',
        });
      } else {
        throw new Error(result?.error || 'Failed to generate receipt');
      }
    } catch (error) {
      toast({
        title: translations?.error || 'Error',
        description:
          translations?.failedToDownloadReceipt || 'Failed to download receipt. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Print receipt function
  const handlePrintReceipt = async () => {
    try {
      // First save the receipt if it hasn't been saved yet
      if (!showSuccessDialog) {
        toast({
          title: translations?.info || 'Info',
          description:
            translations?.pleaseSaveBeforePrinting ||
            'Please save the receipt first before printing',
        });
        return;
      }

      // Get the saved receipt ID from the receipt data
      const response = await fetch('/api/receipt/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiptType: 'outward',
          receiptId: receiptData?.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate receipt');
      }

      const result = await response.json();

      if (result?.success) {
        // Open print window with the generated receipt
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(result?.receiptHTML);
          printWindow.document.close();
          printWindow.focus();

          // Wait for content to load then print
          setTimeout(() => {
            printWindow.print();
          }, 500);
        }

        toast({
          title: translations?.success || 'Success',
          description: translations?.receiptOpenedForPrinting || 'Receipt opened for printing!',
        });
      } else {
        throw new Error(result?.error || 'Failed to generate receipt');
      }
    } catch (error) {
      toast({
        title: translations?.error || 'Error',
        description:
          translations?.failedToPrintReceipt || 'Failed to print receipt. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleItemFormKeyDown = (e: React.KeyboardEvent, field: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (field === 'marking') {
        // Handle marking field
      } else if (field === 'quantity') {
        // Handle quantity field
      } else if (field === 'weight') {
        // Handle weight field
      } else if (field === 'note') {
        handleAddOrUpdateItem();
      }
    }
  };

  // Dynamic form functions
  const addDynamicFormItem = () => {
    const newItem: DynamicFormItem = {
      id: Date.now().toString(),
      marking: '',
      quantity: '',
      weight: '',
      errors: {
        marking: '',
        quantity: '',
        weight: '',
      },
    };
    setDynamicFormItems([...dynamicFormItems, newItem]);
  };

  const removeDynamicFormItem = (id: string) => {
    setDynamicFormItems(dynamicFormItems.filter((item) => item.id !== id));
  };

  const updateDynamicFormItem = (
    id: string,
    field: keyof Omit<DynamicFormItem, 'id' | 'errors'>,
    value: string
  ) => {
    setDynamicFormItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };

          // Auto-populate weight when marking is selected
          if (field === 'marking' && value) {
            const foundMarking = markingOptions.find((opt) => opt.marking === value);
            if (foundMarking) {
              updatedItem.weight = foundMarking.sampleWeight.toString();
            }

            // Fetch stock info when marking is selected
            if (selectedInvoice) {
              fetch(
                `/api/sample/outbound?type=stock-validation&invoiceNumber=${selectedInvoice.invoiceNumber}&marking=${value}`
              )
                .then((res) => res.json())
                .then((result) => {
                  if (result.success) {
                    setDynamicFormItems((prev) =>
                      prev.map((prevItem) =>
                        prevItem.id === id ? { ...prevItem, stockInfo: result.data } : prevItem
                      )
                    );
                  }
                })
                .catch(() => {
                  setDynamicFormItems((prev) =>
                    prev.map((prevItem) =>
                      prevItem.id === id ? { ...prevItem, stockInfo: undefined } : prevItem
                    )
                  );
                });
            }
          }

          // Validate quantity against stock
          if (field === 'quantity' && value && item.stockInfo) {
            const qtyNum = Number(value);
            if (qtyNum > item.stockInfo.availableBoxes) {
              updatedItem.qtyError = `Available stock: ${item.stockInfo.availableBoxes} boxes. Sample taken: ${item.stockInfo.sampleTaken} boxes.`;
            } else {
              updatedItem.qtyError = '';
            }
          }

          // Validate weight against stock
          if (field === 'weight' && value && item.stockInfo) {
            const weightNum = Number(value);
            if (weightNum > item.stockInfo.availableSampleWeight) {
              updatedItem.weightError = `Max allowed is ${item.stockInfo.availableSampleWeight}. Enter value less than or equal to ${item.stockInfo.availableSampleWeight}.`;
            } else {
              updatedItem.weightError = '';
            }
          }

          // Only clear errors, don't set new ones on every change
          const errors = { ...item.errors };
          if (field === 'marking' && value) errors.marking = '';
          if (field === 'quantity' && value && Number(value) > 0) errors.quantity = '';
          if (field === 'weight' && value && Number(value) > 0) errors.weight = '';

          return { ...updatedItem, errors };
        }
        return item;
      })
    );
  };

  const validateDynamicForm = (): boolean => {
    const updatedItems = dynamicFormItems.map((item) => {
      const errors = {
        marking: !item.marking ? 'Marking is required' : '',
        quantity: !item.quantity
          ? 'Quantity is required'
          : Number(item.quantity) <= 0
            ? 'Quantity must be greater than 0'
            : '',
        weight: !item.weight
          ? 'Weight is required'
          : Number(item.weight) <= 0
            ? 'Weight must be greater than 0'
            : '',
      };

      // Check stock validation errors
      const hasStockErrors = item.qtyError || item.weightError;

      return { ...item, errors, hasStockErrors };
    });

    setDynamicFormItems(updatedItems);

    return updatedItems.every(
      (item) =>
        !item.errors.marking && !item.errors.quantity && !item.errors.weight && !item.hasStockErrors
    );
  };

  const handleDynamicFormSubmit = () => {
    if (!selectedInvoice) {
      toast({
        title: 'Error',
        description: translations?.pleaseSelectInvoiceFirst || 'Please select an invoice first',
        variant: 'destructive',
      });
      return;
    }

    if (!validateDynamicForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fix all errors before submitting',
        variant: 'destructive',
      });
      return;
    }

    if (editIndex !== null) {
      // Editing existing item - replace the item at editIndex
      const updatedCart = [...cart];

      // Group items by marking for smart aggregation
      const itemsByMarking: { [marking: string]: DynamicFormItem[] } = {};
      dynamicFormItems.forEach((item) => {
        if (!itemsByMarking[item.marking]) {
          itemsByMarking[item.marking] = [];
        }
        itemsByMarking[item.marking].push(item);
      });

      // Replace the edited item with new aggregated items
      updatedCart.splice(editIndex, 1); // Remove the original item

      Object.entries(itemsByMarking).forEach(([marking, items]) => {
        if (items.length === 1) {
          // Single item - no aggregation needed
          const item = items[0];
          updatedCart.push({
            invoiceId: selectedInvoice.invoiceNumber,
            invoiceLabel: selectedInvoice.invoiceNumber,
            marking: item.marking,
            boxesCount: item.quantity,
            sampleQty: item.weight,
          });
        } else {
          // Multiple items with same marking - aggregate them
          const totalQuantity = items.map((item) => item.quantity).join('+');
          const maxWeight = Math.max(...items.map((item) => Number(item.weight))).toString();

          updatedCart.push({
            invoiceId: selectedInvoice.invoiceNumber,
            invoiceLabel: selectedInvoice.invoiceNumber,
            marking: marking,
            boxesCount: totalQuantity,
            sampleQty: maxWeight,
          });
        }
      });

      setCart(updatedCart);
      setEditIndex(null);
    } else {
      // Adding new items
      const newItems: Item[] = dynamicFormItems.map((item) => ({
        invoiceId: selectedInvoice.invoiceNumber,
        invoiceLabel: selectedInvoice.invoiceNumber,
        marking: item.marking,
        boxesCount: item.quantity,
        sampleQty: item.weight,
      }));

      // Create updated cart by processing all items at once
      let updatedCart = [...cart];

      // Group new items by marking for smart aggregation within the new items
      const itemsByMarking: { [marking: string]: Item[] } = {};
      newItems.forEach((item) => {
        const key = `${item.invoiceId}_${item.marking}`;
        if (!itemsByMarking[key]) {
          itemsByMarking[key] = [];
        }
        itemsByMarking[key].push(item);
      });

      // Process each group
      Object.values(itemsByMarking).forEach((items) => {
        if (items.length === 1) {
          // Single item - check if we can aggregate with existing
          const newItem = items[0];
          const existingIndex = updatedCart.findIndex(
            (cartItem) =>
              cartItem.invoiceId === newItem.invoiceId && cartItem.marking === newItem.marking
          );

          if (existingIndex !== -1) {
            // Aggregate with existing item
            const existingItem = updatedCart[existingIndex];
            const maxWeight = Math.max(Number(existingItem.sampleQty), Number(newItem.sampleQty));
            updatedCart[existingIndex] = {
              ...existingItem,
              boxesCount: `${existingItem.boxesCount}+${newItem.boxesCount}`,
              sampleQty: maxWeight.toString(),
            };
          } else {
            // Add new item
            updatedCart.push(newItem);
          }
        } else {
          // Multiple items with same marking - aggregate them first
          const firstItem = items[0];
          const totalQuantity = items.map((item) => item.boxesCount).join('+');
          const maxWeight = Math.max(...items.map((item) => Number(item.sampleQty))).toString();

          const aggregatedItem: Item = {
            invoiceId: firstItem.invoiceId,
            invoiceLabel: firstItem.invoiceLabel,
            marking: firstItem.marking,
            boxesCount: totalQuantity,
            sampleQty: maxWeight,
          };

          // Check if we can aggregate with existing
          const existingIndex = updatedCart.findIndex(
            (cartItem) =>
              cartItem.invoiceId === aggregatedItem.invoiceId &&
              cartItem.marking === aggregatedItem.marking
          );

          if (existingIndex !== -1) {
            // Aggregate with existing item
            const existingItem = updatedCart[existingIndex];
            const maxWeightFinal = Math.max(
              Number(existingItem.sampleQty),
              Number(aggregatedItem.sampleQty)
            );
            updatedCart[existingIndex] = {
              ...existingItem,
              boxesCount: `${existingItem.boxesCount}+${aggregatedItem.boxesCount}`,
              sampleQty: maxWeightFinal.toString(),
            };
          } else {
            // Add new aggregated item
            updatedCart.push(aggregatedItem);
          }
        }
      });

      // Update cart state once with all changes
      setCart(updatedCart);
    }

    // Reset dynamic form
    setDynamicFormItems([]);
    setSelectedInvoice(null);
    setDialogOpen(false);

    // Also reset the original form states
    setItemForm(initialItemForm);
    setInvoice(null);
    setMarking(null);
    setQtyError('');
    setWeightError('');

    toast({
      title: 'Success',
      description:
        editIndex !== null
          ? 'Item updated successfully!'
          : `${dynamicFormItems.length} item(s) added successfully!`,
    });
  };

  return (
    <div className="max-w-3xl mx-auto p-3 sm:p-4 md:p-6">
      <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4">
        {translations?.sampleOutwardReceiptTitle || 'Sample Outward Receipt'}
      </h2>

      {/* Receipt Details Form */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div className="sm:col-span-2">
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 text-gray-700">
            {translations?.receiptNoLabel || 'Receipt No.'}
          </label>
          <Input
            placeholder={translations?.receiptNoLabel || 'Receipt No.'}
            value={receiptNo}
            onChange={(e) => setReceiptNo(e.target.value)}
            readOnly
            className="bg-gray-100 text-sm sm:text-base"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 text-gray-700">
            {translations?.traderNameLabel || 'Trader Name'}
          </label>
          <Input
            placeholder={translations?.enterTraderName || 'Enter trader name'}
            value={traderName}
            onChange={(e) => {
              setTraderName(e.target.value);
              clearSavedReceiptNo();
            }}
            className="text-sm sm:text-base"
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 text-gray-700">
            {translations?.addressLabel || 'Address'}
          </label>
          <Input
            placeholder={translations?.enterAddress || 'Enter address'}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              clearSavedReceiptNo();
            }}
            className="text-sm sm:text-base"
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 text-gray-700">
            {translations?.pocLabel || 'POC'}
          </label>
          <Input
            placeholder={translations?.enterPOCName || 'Enter POC name'}
            value={poc}
            onChange={(e) => setPoc(e.target.value)}
            className="text-sm sm:text-base"
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 text-gray-700">
            {translations?.mobileNumber || translations?.mobileLabel || 'Mobile Number'}
          </label>
          <Input
            placeholder={translations?.enter10DigitMobile || 'Enter 10-digit mobile number'}
            value={mobileNumber}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, ''); // Only allow digits
              setMobileNumber(value);
              if (value.length > 10) {
                setMobileNumber(value.slice(0, 10)); // Limit to 10 digits
              }
              if (value && value.length !== 10) {
                setMobileError(
                  translations?.mobileMustBe10Digits || 'Mobile number must be exactly 10 digits'
                );
              } else {
                setMobileError('');
              }
            }}
            maxLength={10}
            className="text-sm sm:text-base"
          />
          {mobileError && <div className="text-xs text-red-600 mt-1">{mobileError}</div>}
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 text-gray-700">
            {translations?.destinationLabel || 'Destination'}
          </label>
          <Input
            placeholder={translations?.enterDestination || 'Enter destination'}
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              clearSavedReceiptNo();
            }}
            className="text-sm sm:text-base"
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2 text-gray-700">
            {translations?.vehicleNoLabel || 'Vehicle No.'}
          </label>
          <Input
            placeholder={translations?.enterVehicleNumber || 'Enter vehicle number'}
            value={vehicleNo}
            onChange={(e) => {
              setVehicleNo(e.target.value);
              clearSavedReceiptNo();
            }}
            className="text-sm sm:text-base"
          />
        </div>
      </div>

      {/* Add Item Button */}
      <div className="flex justify-between items-center mb-3 sm:mb-4">
        <div className="text-base sm:text-lg font-semibold"></div>
        <Button
          variant="default"
          onClick={() => {
            setItemForm(initialItemForm);
            setEditIndex(null);
            setInvoice(null);
            setMarking(null);
            setDynamicFormItems([]);
            setSelectedInvoice(null);
            setDialogOpen(true);
          }}
          className="text-sm sm:text-base"
        >
          <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />{' '}
          {translations?.addItem || 'Add Item'}
        </Button>
      </div>

      {/* Items Table - Desktop View */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              {[
                translations?.srNo || 'Sr. No.',
                translations?.invoice || translations?.invoiceNumber || 'Invoice',
                translations?.marking || 'Marking',
                translations?.quantity || 'Quantity',
                translations?.sampleWeightPerBox || 'Sample Weight (Per Box)',
                translations?.totalWt || 'Total Weight',
                translations?.actions || 'Actions',
              ]?.map((header, i) => (
                <TableHead key={i}>{header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {cart?.map((row, idx) => {
              const cells = [
                idx + 1,
                row?.invoiceId,
                row?.marking,
                <div>
                  <div className="font-medium">{row?.boxesCount}</div>
                  {row?.boxesCount?.includes('+') && (
                    <div className="text-xs text-gray-500">
                      Total: {calculateTotal(row?.boxesCount || '0')}
                    </div>
                  )}
                </div>,
                <div>
                  <div className="font-medium">{row?.sampleQty}</div>
                  {row?.boxesCount?.includes('+') && (
                    <div className="text-xs text-gray-500">Max weight per box</div>
                  )}
                </div>,
                (() => {
                  const qty = calculateTotal(row?.boxesCount || '0');
                  const w = Number(row?.sampleQty || 0);
                  return (qty * w).toFixed(2);
                })(),
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(idx)}>
                    <Pencil className="w-4 h-4 mr-1" /> {translations?.edit || 'Edit'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs font-bold text-red-600 border-red-600"
                    onClick={() => handleDelete(idx)}
                  >
                    <Trash2 className="w-4 h-4 mr-1" /> {translations?.delete || 'Delete'}
                  </Button>
                </div>,
              ];
              return (
                <TableRow key={idx}>
                  {cells.map((cell, i) => (
                    <TableCell key={i}>{cell}</TableCell>
                  ))}
                </TableRow>
              );
            })}
            <TableRow className="font-semibold">
              <TableCell colSpan={3}>{translations?.total || 'Total'}:</TableCell>
              <TableCell>{totalBoxes}</TableCell>
              <TableCell>-</TableCell>
              <TableCell>{totalWeight.toFixed(2)}</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      {/* Items Table - Mobile View */}
      <div className="md:hidden space-y-4">
        {cart?.map((row, idx) => {
          const qty = calculateTotal(row?.boxesCount || '0');
          const w = Number(row?.sampleQty || 0);
          const totalWt = (qty * w).toFixed(2);

          return (
            <Card key={idx} className="border-l-4 border-blue-500">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="font-semibold text-lg">#{idx + 1}</div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(idx)}>
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-600"
                      onClick={() => handleDelete(idx)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{translations?.invoice || 'Invoice'}:</span>
                    <span className="font-medium">{row?.invoiceId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{translations?.marking || 'Marking'}:</span>
                    <span className="font-medium">{row?.marking}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{translations?.quantity || 'Quantity'}:</span>
                    <div className="text-right">
                      <div className="font-medium">{row?.boxesCount}</div>
                      {row?.boxesCount?.includes('+') && (
                        <div className="text-xs text-gray-500">Total: {qty}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {translations?.sampleWeightPerBox || 'Weight/Box'}:
                    </span>
                    <div className="text-right">
                      <div className="font-medium">{row?.sampleQty} kg</div>
                      {row?.boxesCount?.includes('+') && (
                        <div className="text-xs text-gray-500">Max weight</div>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-gray-600 font-semibold">
                      {translations?.totalWt || 'Total Weight'}:
                    </span>
                    <span className="font-bold text-blue-600">{totalWt} kg</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Total Summary Card */}
        {cart.length > 0 && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">
                    {translations?.total || 'Total'} {translations?.quantity || 'Quantity'}:
                  </span>
                  <span className="font-bold text-blue-600">{totalBoxes}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">
                    {translations?.total || 'Total'} {translations?.totalWt || 'Weight'}:
                  </span>
                  <span className="font-bold text-green-600">{totalWeight.toFixed(2)} kg</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Review & Save Button - Only one button adjacent to Cancel */}
      <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-4 sm:mt-6">
        <Button variant="secondary" className="w-full sm:w-auto text-sm sm:text-base">
          <X className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> {translations?.cancel || 'Cancel'}
        </Button>
        <Button
          variant="default"
          onClick={() => setReviewOpen(true)}
          disabled={cart.length === 0}
          className="w-full sm:w-auto text-sm sm:text-base"
        >
          <Save className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />{' '}
          {translations?.reviewSubmit || 'Review & Save'}
        </Button>
      </div>

      {/* Dynamic Add Item Dialog for Sample Outward */}
      {dialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 sm:mb-6">
              <h3 className="text-base sm:text-lg font-bold pr-2">
                {editIndex !== null
                  ? translations?.editMultipleItems || 'Edit Multiple Items'
                  : translations?.addMultipleItems || 'Add Multiple Items'}
              </h3>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDialogOpen(false);
                  setDynamicFormItems([]);
                  setSelectedInvoice(null);
                  setEditIndex(null);
                }}
                className="flex-shrink-0"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4" />
              </Button>
            </div>

            {/* Invoice Selection */}
            <div className="mb-4 sm:mb-6">
              <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                {translations?.invoice || 'Invoice'}
              </label>
              <Combobox
                options={invoiceOptions.map((opt) => ({
                  value: opt.invoiceNumber,
                  label: opt.invoiceNumber,
                }))}
                value={selectedInvoice?.invoiceNumber}
                onValueChange={(value) => {
                  const found = invoiceOptions.find((opt) => opt.invoiceNumber === value);
                  setSelectedInvoice(found || null);
                  // Reset dynamic form items when invoice changes
                  setDynamicFormItems([]);
                }}
                placeholder={translations?.selectInvoice || 'Select Invoice...'}
                searchPlaceholder={translations?.searchInvoice || 'Search invoice...'}
                emptyMessage={translations?.noInvoiceFound || 'No invoice found.'}
              />
            </div>

            {/* Dynamic Form Items */}
            {selectedInvoice && (
              <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
                  <h4 className="text-sm sm:text-base font-semibold">
                    {(translations?.itemsForInvoice || 'Items for Invoice') + ': '}
                    <span className="block sm:inline text-blue-600">
                      {selectedInvoice.invoiceNumber}
                    </span>
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addDynamicFormItem}
                    disabled={!selectedInvoice}
                    className="w-full sm:w-auto text-xs sm:text-sm"
                  >
                    <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />{' '}
                    {translations?.addItem || 'Add Item'}
                  </Button>
                </div>

                {dynamicFormItems.length === 0 && (
                  <div className="text-center py-6 sm:py-8 text-gray-500 text-xs sm:text-sm">
                    {translations?.clickAddItemToStart ||
                      'Click "Add Item" to start adding marking items'}
                  </div>
                )}

                {dynamicFormItems.map((item, index) => (
                  <Card key={item.id} className="border-2">
                    <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-xs sm:text-sm font-semibold">
                          Item {index + 1}
                        </CardTitle>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeDynamicFormItem(item.id)}
                          className="text-red-600 border-red-600 hover:bg-red-50 flex-shrink-0"
                        >
                          <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-6 pt-0 sm:pt-0">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                          {translations?.marking || 'Marking'}
                        </label>
                        <Combobox
                          options={markingOptions.map((opt) => ({
                            value: opt.marking,
                            label: opt.marking,
                          }))}
                          value={item.marking}
                          onValueChange={(value) =>
                            updateDynamicFormItem(item.id, 'marking', value)
                          }
                          placeholder={translations?.selectMarking || 'Select Marking...'}
                          searchPlaceholder={translations?.searchMarking || 'Search marking...'}
                          emptyMessage={translations?.noMarkingFound || 'No marking found.'}
                        />
                        {item.errors.marking && (
                          <div className="text-xs text-red-600 mt-1">{item.errors.marking}</div>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                          {translations?.quantity || 'Quantity'}
                        </label>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) =>
                            updateDynamicFormItem(item.id, 'quantity', e.target.value)
                          }
                          placeholder={translations?.enterQuantity || 'Enter quantity'}
                          className="text-sm sm:text-base"
                        />
                        {item.stockInfo && (
                          <div className="text-xs text-gray-600 mt-1">
                            {(translations?.available || 'Available') + ': '}{' '}
                            {item.stockInfo.availableBoxes} {translations?.boxes || 'boxes'} |{' '}
                            {(translations?.sampleTaken || 'Sample taken') + ': '}{' '}
                            {item.stockInfo.sampleTaken} {translations?.boxes || 'boxes'}
                          </div>
                        )}
                        {/* Show weight per box info if marking is selected */}
                        {item.marking &&
                          (() => {
                            const foundMarking = markingOptions.find(
                              (opt) => opt.marking === item.marking
                            );
                            return foundMarking ? (
                              <div className="text-xs text-blue-600 mt-1">
                                {(translations?.weightPerBox || 'Weight per box') + ': '}{' '}
                                {foundMarking.sampleWeight} |{' '}
                                {translations?.autoPopulatedFromMarking ||
                                  'Auto-populated from marking'}
                              </div>
                            ) : null;
                          })()}
                        {item.qtyError && (
                          <div className="text-xs text-red-600 mt-1">{item.qtyError}</div>
                        )}
                        {item.errors.quantity && (
                          <div className="text-xs text-red-600 mt-1">{item.errors.quantity}</div>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                          {translations?.sampleWeightPerBox || 'Sample Weight (Per Box)'}
                        </label>
                        <Input
                          type="number"
                          value={item.weight}
                          onChange={(e) => updateDynamicFormItem(item.id, 'weight', e.target.value)}
                          placeholder={translations?.enterWeightPerBox || 'Enter weight per box'}
                          className="text-sm sm:text-base"
                        />
                        {/* Show max weight info if marking is selected */}
                        {item.marking &&
                          (() => {
                            const foundMarking = markingOptions.find(
                              (opt) => opt.marking === item.marking
                            );
                            return foundMarking ? (
                              <div className="text-xs text-gray-600 mt-1">
                                {(translations?.maxWeightPerBox || 'Max weight per box') + ': '}{' '}
                                {foundMarking.sampleWeight}
                              </div>
                            ) : null;
                          })()}
                        {item.weightError && (
                          <div className="text-xs text-red-600 mt-1">{item.weightError}</div>
                        )}
                        {item.errors.weight && (
                          <div className="text-xs text-red-600 mt-1">{item.errors.weight}</div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 sm:pt-4 border-t">
              <Button
                variant="secondary"
                onClick={() => {
                  setDialogOpen(false);
                  setDynamicFormItems([]);
                  setSelectedInvoice(null);
                }}
                className="w-full sm:w-auto text-sm sm:text-base"
              >
                <X className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> {translations?.cancel || 'Cancel'}
              </Button>
              <Button
                variant="default"
                onClick={handleDynamicFormSubmit}
                disabled={
                  !selectedInvoice ||
                  dynamicFormItems.length === 0 ||
                  dynamicFormItems.some((item) => item.qtyError || item.weightError)
                }
                className="w-full sm:w-auto text-sm sm:text-base"
              >
                {editIndex !== null ? (
                  <>
                    <Save className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />{' '}
                    {translations?.updateAllItems || 'Update All Items'}
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />{' '}
                    {translations?.addAllItems || 'Add All Items'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Review Dialog */}
      <CustomReviewOrderDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        receiptData={{
          receiptNo,
          traderName,
          address,
          destination,
          vehicleNo,
          poc,
          mobileNumber,
        }}
        cart={cart.map((item) => ({
          type: item?.invoiceId,
          marking: item?.marking,
          quantity: calculateTotal(item?.boxesCount),
          weight: Number(item?.sampleQty),
          totalWeight: calculateTotal(item?.boxesCount) * Number(item?.sampleQty),
          note: '',
        }))}
        onSubmit={handleSaveReceipt}
        onEdit={handleEdit}
        translations={{
          ...translations,
          reviewInwardOrder: 'Review Sample Outward Receipt',
          name: 'Receipt No.',
          mobileNumber: 'Trader Name',
          inwardDate: 'Address',
        }}
        isSubmitting={isSaving}
      />

      {/* Custom Success Dialog with Download and Print buttons */}
      {showSuccessDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-3 sm:p-4">
          <div className="bg-white max-w-md w-full shadow-2xl relative rounded-lg">
            <div className="p-4 sm:p-6 text-center">
              <div className="text-green-600 text-4xl sm:text-5xl mb-3 sm:mb-4">🎉</div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                {translations?.orderSubmittedSuccess || 'Order Submitted Successfully!'}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                {translations?.outwardReceiptGenerated ||
                  'Your sample outward receipt has been generated'}
              </p>
              <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                {translations?.receiptNumberLabel || 'Receipt Number'}:
                <span className="font-bold text-blue-600 block sm:inline mt-1 sm:mt-0 sm:ml-1">
                  {savedReceiptNo}
                </span>
              </p>

              {/* Download and Print buttons */}
              <div className="flex flex-col sm:flex-row gap-2 mb-3 sm:mb-4">
                <Button
                  onClick={handleDownloadReceipt}
                  variant="outline"
                  className="flex-1 text-sm sm:text-base"
                >
                  <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  {translations?.downloadReceipt || 'Download Receipt'}
                </Button>
                <Button
                  onClick={handlePrintReceipt}
                  variant="outline"
                  className="flex-1 text-sm sm:text-base"
                >
                  <Printer className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  {translations?.printReceipt || 'Print Receipt'}
                </Button>
              </div>

              <Button
                onClick={() => {
                  setShowSuccessDialog(false);
                  setSavedReceiptNo('');
                }}
                className="w-full text-sm sm:text-base"
              >
                {translations?.close || 'Close'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
