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
import { Card } from '@/components/ui/card';
import { Plus, Pencil, Trash2, Save, X, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ReviewOrderDialog } from '@/app/inward/components/ReviewOrderDialog';
import { SuccessNotification } from '@/app/inward/components/SuccessNotification';
import { Download, Printer } from 'lucide-react';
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
      <div className="bg-white rounded-lg p-4 sm:p-6 max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b px-2 sm:px-4 pt-2 sm:pt-4 pb-2">
          <h3 className="text-base sm:text-lg font-bold text-gray-900">
            {translations?.reviewSampleInwardReceipt || 'Review Sample Inward Receipt'}
          </h3>
        </div>
        <div className="px-2 sm:px-4 py-3">
          {/* Receipt Details Section */}
          <div className="bg-blue-50 rounded-lg w-full p-3 sm:p-5 mb-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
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
                <span className="font-bold">{translations?.fromLabel || 'From'}:</span>{' '}
                <span className="font-medium text-gray-900">{receiptData?.from}</span>
              </div>
              <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                <span className="font-bold">{translations?.vehicleNoLabel || 'Vehicle No.'}:</span>{' '}
                <span className="font-medium text-gray-900">{receiptData?.vehicleNo}</span>
              </div>
              <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                <span className="font-bold">
                  {translations?.outwardReceiptNoLabel || 'Outward Receipt No.'}:
                </span>{' '}
                <span className="font-medium text-gray-900">{receiptData?.outwardReceiptNo}</span>
              </div>
              {receiptData?.poc && (
                <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                  <span className="font-bold">{translations?.pocLabel || 'POC'}:</span>{' '}
                  <span className="font-medium text-gray-900">{receiptData?.poc}</span>
                </div>
              )}
              {receiptData?.mobileNumber && (
                <div className="text-xs sm:text-sm text-gray-700 font-semibold">
                  <span className="font-bold">{translations?.mobileLabel || 'Mobile Number'}:</span>{' '}
                  <span className="font-medium text-gray-900">{receiptData?.mobileNumber}</span>
                </div>
              )}
              {receiptData?.note && (
                <div className="text-xs sm:text-sm text-gray-700 font-semibold sm:col-span-2">
                  <span className="font-bold">{translations?.note || 'Note'}:</span>{' '}
                  <span className="font-medium text-gray-900">{receiptData?.note}</span>
                </div>
              )}
            </div>
          </div>
          <hr className="my-2 border-gray-200" />
          <div className="rounded-lg border mb-3 w-full overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-blue-50">
                <tr>
                  <th className="text-left p-1.5 sm:p-2 font-medium">
                    {translations?.itemType || 'Invoice'}
                  </th>
                  <th className="text-left p-1.5 sm:p-2 font-medium">
                    {translations?.marking || 'Marking'}
                  </th>
                  <th className="text-left p-1.5 sm:p-2 font-medium">
                    {translations?.qty || 'Qty'}
                  </th>
                  <th className="text-left p-1.5 sm:p-2 font-medium">
                    {translations?.wtPerQty || 'Wt/Qty'}
                  </th>
                  <th className="text-left p-1.5 sm:p-2 font-medium">
                    {translations?.totalWt || 'Total Wt'}
                  </th>
                  <th className="text-left p-1.5 sm:p-2 font-medium">{translations?.note}</th>
                  <th className="text-left p-1.5 sm:p-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item: any, idx: number) => (
                  <tr key={idx} className="bg-white border-b">
                    <td className="p-1.5 sm:p-2">{item?.type}</td>
                    <td className="p-1.5 sm:p-2">{item?.marking}</td>
                    <td className="p-1.5 sm:p-2">{item?.quantity}</td>
                    <td className="p-1.5 sm:p-2">{item?.weight} kg/Q</td>
                    <td className="p-1.5 sm:p-2">{item?.totalWeight}</td>
                    <td className="p-1.5 sm:p-2">{item?.note}</td>
                    <td className="p-1.5 sm:p-2">
                      <button
                        className="px-2 sm:px-3 py-1 text-xs border rounded hover:bg-gray-50"
                        onClick={() => {
                          onOpenChange(false);
                          setTimeout(() => onEdit(idx), 300);
                        }}
                      >
                        {translations?.edit}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-center gap-2 sm:gap-4 mt-4 sm:mt-6">
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-4 py-2 border rounded hover:bg-gray-50 text-sm sm:text-base"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              <X className="h-3 w-3 sm:h-4 sm:w-4" />
              {translations?.cancel || 'Cancel'}
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50 text-sm sm:text-base"
              onClick={onSubmit}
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
                  {translations?.submitting || 'Saving...'}
                </>
              ) : (
                <>
                  <Save className="h-3 w-3 sm:h-4 sm:w-4" />
                  {translations?.submit || 'Save'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SampleOutwardItem {
  srNo: number;
  invoiceId: string;
  marking: string;
  quantity: number;
  sampleWeight: number;
}

interface SampleOutwardReceipt {
  id: string;
  receiptNo: string;
  traderName: string;
  address: string;
  destination: string;
  vehicleNo: string;
  poc?: string;
  mobileNumber?: string;
  items: SampleOutwardItem[];
}

interface Item {
  srNo: number;
  invoiceId: string;
  marking: string;
  boxesOut: string;
  boxesIn: string;
  sampleQtyOut: string;
  sampleQtyIn: string;
}

interface ItemValidation {
  boxesError?: string;
  sampleError?: string;
  stockInfo?: {
    sampleTaken: number;
    availableSampleWeight: number;
  };
}

export default function SampleInwardPage() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations =
    preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;

  // Form fields
  const [receiptNo, setReceiptNo] = useState('Loading...');
  const [traderName, setTraderName] = useState('');
  const [address, setAddress] = useState('');
  const [from, setFrom] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [outwardReceiptNo, setOutwardReceiptNo] = useState('');
  const [poc, setPoc] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [note, setNote] = useState('');

  // Cart and dialog
  const [cart, setCart] = useState<Item[]>([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [savedReceiptNo, setSavedReceiptNo] = useState<string>('');
  const [itemValidations, setItemValidations] = useState<Record<number, ItemValidation>>({});

  // Function to clear saved receipt number when starting a new receipt
  const clearSavedReceiptNo = () => {
    if (savedReceiptNo) {
      setSavedReceiptNo('');
    }
  };

  // Auto-generate receipt number
  const generateReceiptNumber = async () => {
    try {
      const response = await fetch('/api/sample/inbound?type=receipts');
      const result = await response.json();

      if (result.success) {
        const existingReceipts = result.data || [];
        let maxNumber = 0;

        existingReceipts.forEach((receipt: any) => {
          if (receipt?.receiptNo && receipt?.receiptNo?.startsWith('SOI-')) {
            const number = parseInt(receipt?.receiptNo?.substring(4));
            if (!isNaN(number) && number > maxNumber) {
              maxNumber = number;
            }
          }
        });

        const nextNumber = maxNumber + 1;
        const newReceiptNo = `SOI-${nextNumber.toString().padStart(3, '0')}`;
        setReceiptNo(newReceiptNo);
      } else {
        setReceiptNo('SOI-001');
      }
    } catch (error) {
      setReceiptNo('SOI-001');
    }
  };

  // Fetch outward receipt data when outward receipt number is entered
  const fetchOutwardReceipt = async (receiptNo: string) => {
    if (!receiptNo.trim()) return;

    try {
      const response = await fetch(
        `/api/sample/inbound?type=outward-receipt&receiptNo=${receiptNo}`
      );
      const result = await response.json();

      if (result.success) {
        const outwardReceipt: SampleOutwardReceipt = result.data;

        // Auto-populate form fields with optional chaining
        setTraderName(outwardReceipt?.traderName || '');
        setAddress(outwardReceipt?.address || '');
        setFrom(outwardReceipt?.destination || '');
        setVehicleNo(outwardReceipt?.vehicleNo || '');
        setPoc(outwardReceipt?.poc || '');
        setMobileNumber(outwardReceipt?.mobileNumber || '');

        // Auto-populate cart with outward items with optional chaining
        const items: Item[] = (outwardReceipt?.items || []).map((item, index) => ({
          srNo: index + 1,
          invoiceId: item?.invoiceId || '',
          marking: item?.marking || '',
          boxesOut: (item?.quantity || 0).toString(),
          boxesIn: '',
          sampleQtyOut: (item?.sampleWeight || 0).toString(),
          sampleQtyIn: '',
        }));

        setCart(items);

        toast({
          title: translations?.success || 'Success',
          description: 'Sample Outward Receipt data loaded successfully!',
        });
      } else {
        toast({
          title: translations?.error || 'Error',
          description: result.error || 'Sample Outward Receipt not found',
          variant: 'destructive',
        });
        // Clear form if receipt not found
        setTraderName('');
        setAddress('');
        setFrom('');
        setVehicleNo('');
        setPoc('');
        setMobileNumber('');
        setMobileError('');
        setCart([]);
      }
    } catch (error) {
      toast({
        title: translations?.error || 'Error',
        description: 'Failed to fetch Sample Outward Receipt',
        variant: 'destructive',
      });
    }
  };

  // Handle outward receipt number change
  const handleOutwardReceiptChange = (value: string) => {
    // If user tries to remove SO- prefix, prevent it
    if (value?.length < 3 && outwardReceiptNo?.startsWith('SO-')) {
      return; // Don't allow deletion of SO- prefix
    }

    // Ensure SO- prefix is always present when there's content
    if (value && !value?.toUpperCase()?.startsWith('SO-')) {
      value = `SO-${value}`;
    }

    // Only allow numbers after SO- prefix
    if (value?.toUpperCase()?.startsWith('SO-')) {
      const numericPart = value?.substring(3)?.replace(/[^0-9]/g, '') || '';
      value = numericPart ? `SO-${numericPart}` : 'SO-';
    }

    setOutwardReceiptNo(value);

    // For API call, use the formatted version
    if (value && value !== 'SO-') {
      fetchOutwardReceipt(value);
    } else {
      // Clear form if outward receipt number is empty
      setTraderName('');
      setAddress('');
      setFrom('');
      setVehicleNo('');
      setPoc('');
      setMobileNumber('');
      setMobileError('');
      setNote('');
      setCart([]);
    }
  };

  // Handle focus event - add SO- prefix if empty
  const handleOutwardReceiptFocus = () => {
    if (!outwardReceiptNo) {
      setOutwardReceiptNo('SO-');
    }
  };

  // Handle blur event - only clear if just SO- exists
  const handleOutwardReceiptBlur = () => {
    if (outwardReceiptNo === 'SO-') {
      setOutwardReceiptNo('');
    }
    // Keep the full SO-123 format visible after blur
  };

  // Handle item change (only IN fields are editable)
  const handleItemChange = async (
    index: number,
    field: 'boxesIn' | 'sampleQtyIn',
    value: string
  ) => {
    const updatedCart = [...cart];
    const sanitized =
      field === 'sampleQtyIn' ? value.replace(/[^0-9.]/g, '') : value.replace(/[^0-9]/g, '');
    updatedCart[index][field] = sanitized;
    setCart(updatedCart);
    clearSavedReceiptNo();

    // Validate against OUT values and inventory sample/weight
    const it = updatedCart[index];
    const boxesOutNum = Number(it.boxesOut || 0);
    const boxesInNum = Number(it.boxesIn || 0);
    const sampleOutNum = Number(it.sampleQtyOut || 0);
    const sampleInNum = Number(it.sampleQtyIn || 0);

    const newVal: ItemValidation = { ...(itemValidations[index] || {}) };

    // Step 1: Compare against OUT values first
    newVal.boxesError =
      boxesInNum > boxesOutNum
        ? `Out is ${boxesOutNum}. You cannot enter a value greater than that.`
        : '';
    newVal.sampleError =
      sampleInNum > sampleOutNum
        ? `Out is ${sampleOutNum}. You cannot enter a value greater than that.`
        : '';

    // Fetch inventory stock info (sample taken and max per-box weight)
    try {
      const resp = await fetch(
        `/api/sample/outbound?type=stock-validation&invoiceNumber=${encodeURIComponent(it.invoiceId)}&marking=${encodeURIComponent(it.marking)}`
      );
      const result = await resp.json();
      if (result?.success) {
        const { sampleTaken, availableSampleWeight } = result.data || {};
        newVal.stockInfo = { sampleTaken, availableSampleWeight };

        // Step 2: Only if not exceeding OUT, check DB availability
        if (!newVal.boxesError && boxesInNum > (sampleTaken || 0)) {
          newVal.boxesError = `The sample available in DB is ${sampleTaken || 0}. Enter the In quantity less than or equal to ${sampleTaken || 0}.`;
        }
        if (!newVal.sampleError && sampleInNum > (availableSampleWeight || 0)) {
          newVal.sampleError = `The sample available in DB is ${availableSampleWeight || 0}. Enter the In weight per box less than or equal to ${availableSampleWeight || 0}.`;
        }
      }
    } catch (e) {
      // ignore network errors, keep basic validation
    }

    setItemValidations((prev) => ({ ...prev, [index]: newVal }));
  };

  // Totals
  const totalBoxesOut = cart.reduce((sum, item) => sum + Number(item?.boxesOut || 0), 0);
  const totalBoxesIn = cart.reduce((sum, item) => sum + Number(item?.boxesIn || 0), 0);
  const totalQtyOut = cart.reduce((sum, item) => sum + Number(item?.sampleQtyOut || 0), 0);
  const totalQtyIn = cart.reduce((sum, item) => sum + Number(item?.sampleQtyIn || 0), 0);

  const hasValidationErrors = cart.some((_, idx) => {
    const v = itemValidations?.[idx];
    return !!(
      v &&
      ((v?.boxesError && v?.boxesError.length > 0) || (v?.sampleError && v?.sampleError.length > 0))
    );
  });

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
    if (
      !receiptNo ||
      !traderName ||
      !address ||
      !from ||
      !vehicleNo ||
      !outwardReceiptNo ||
      cart.length === 0
    ) {
      toast({
        title: translations?.validationError || 'Validation Error',
        description: 'Please fill all required fields and ensure outward receipt is loaded.',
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

    // Validate that all IN fields are filled
    const hasEmptyInFields = cart.some((item) => !item?.boxesIn || !item?.sampleQtyIn);
    if (hasEmptyInFields) {
      toast({
        title: translations?.validationError || 'Validation Error',
        description:
          translations?.validationFillInFields || 'Please fill all IN quantities and weights.',
        variant: 'destructive',
      });
      return;
    }

    // Validate IN <= OUT for both boxes and sample quantity per box
    const hasInvalidInValues = cart.some(
      (item) =>
        Number(item.boxesIn) > Number(item.boxesOut) ||
        Number(item.sampleQtyIn) > Number(item.sampleQtyOut)
    );
    if (hasInvalidInValues) {
      toast({
        title: translations?.validationError || 'Validation Error',
        description:
          translations?.validationInLeOut ||
          "'In' quantities must be less than or equal to the corresponding 'Out' values.",
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      // Fetch fresh receipt number to avoid conflicts
      let freshReceiptNo = receiptNo;
      try {
        const receiptResponse = await fetch('/api/sample/inbound?type=receipts');
        const receiptResult = await receiptResponse.json();

        if (receiptResult?.success) {
          const existingReceipts = receiptResult?.data || [];
          let maxNumber = 0;

          existingReceipts.forEach((receipt: any) => {
            if (receipt?.receiptNo && receipt?.receiptNo?.startsWith('SOI-')) {
              const number = parseInt(receipt?.receiptNo?.substring(4));
              if (!isNaN(number) && number > maxNumber) {
                maxNumber = number;
              }
            }
          });

          const nextNumber = maxNumber + 1;
          freshReceiptNo = `SOI-${nextNumber.toString().padStart(3, '0')}`;
        }
      } catch (error) {
        // Continue with existing receipt number if fetch fails
      }

      const response = await fetch('/api/sample/inbound', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiptNo: freshReceiptNo,
          traderName,
          address,
          from,
          vehicleNo,
          outwardReceiptNo,
          poc,
          mobileNumber,
          note,
          items: cart,
        }),
      });

      const result = await response.json();

      if (result?.success) {
        // Store the receipt data for download/print
        setReceiptData(result?.data);

        // Store the current receipt number before generating the next one
        setSavedReceiptNo(receiptNo);

        toast({
          title: 'Success',
          description: 'Sample Inward Receipt saved successfully!',
        });

        // Reset form and generate new receipt number
        setTraderName('');
        setAddress('');
        setFrom('');
        setVehicleNo('');
        setOutwardReceiptNo('');
        setPoc('');
        setMobileNumber('');
        setMobileError('');
        setNote('');
        setCart([]);
        setReviewOpen(false);
        setShowSuccessDialog(true);

        // Generate next receipt number for future use
        generateReceiptNumber();
      } else {
        toast({
          title: 'Error',
          description: result?.error || 'Failed to save receipt',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An unexpected error occurred while saving the receipt.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Generate receipt number on component mount
  useEffect(() => {
    generateReceiptNumber();
  }, []);

  // Download receipt function
  // Simple handleDownloadReceipt function - replace your existing one with this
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

      toast({
        title: 'Generating PDF...',
        description: 'Please wait while we prepare your receipt for download.',
      });

      // Get the saved receipt HTML (same as print)
      const response = await fetch('/api/receipt/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          receiptType: 'inward',
          receiptId: receiptData?.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate receipt');
      }

      const result = await response.json();

      if (result?.success) {
        // Use the html-to-pdf utility to directly download the PDF
        const fileName = `Sample_Inward_Receipt_${savedReceiptNo}`;
        await downloadReceiptHtmlAsPdf(result?.receiptHTML, fileName);

        toast({
          title: 'Success',
          description: 'Receipt PDF downloaded successfully!',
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
          receiptType: 'inward',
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

  return (
    <div className="max-w-6xl mx-auto p-3 sm:p-4 md:p-6">
      <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4">
        {translations?.sampleInwardReceiptTitle || 'Sample Inward Receipt'}
      </h2>

      {/* Receipt Details Form */}
      <div className="mb-3 sm:mb-4">
        <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
          {translations?.outwardReceiptInputLabel || 'Sample Outward Receipt No.'}
        </label>
        <Input
          placeholder={translations?.outwardReceiptPlaceholder || 'Enter numbers only (e.g., 001)'}
          value={outwardReceiptNo}
          onChange={(e) => {
            handleOutwardReceiptChange(e.target.value);
            clearSavedReceiptNo();
          }}
          onFocus={handleOutwardReceiptFocus}
          onBlur={handleOutwardReceiptBlur}
          className="text-sm sm:text-base"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
            {translations?.receiptNoLabel || 'Receipt No.'}
          </label>
          <Input value={receiptNo} readOnly className="bg-gray-100 text-sm sm:text-base" />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
            {translations?.traderNameLabel || 'Trader Name'}
          </label>
          <Input value={traderName} readOnly className="bg-gray-100 text-sm sm:text-base" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
            {translations?.pocLabel || 'POC'}
          </label>
          <Input
            placeholder={translations?.enterPOCName || 'Enter POC name'}
            value={poc}
            onChange={(e) => {
              setPoc(e.target.value);
              clearSavedReceiptNo();
            }}
            className="text-sm sm:text-base"
          />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
            {translations?.mobileNumber || translations?.mobileLabel || 'Mobile Number'}
          </label>
          <Input
            placeholder={translations?.enter10DigitMobile || 'Enter 10-digit mobile number'}
            value={mobileNumber}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, ''); // Only allow digits
              setMobileNumber(value);
              clearSavedReceiptNo();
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
            {translations?.addressLabel || 'Address'}
          </label>
          <Input value={address} readOnly className="bg-gray-100 text-sm sm:text-base" />
        </div>
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div>
          <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
            {translations?.fromLabel || 'From'}
          </label>
          <Input value={from} readOnly className="bg-gray-100 text-sm sm:text-base" />
        </div>
        <div></div>
      </div>

      {/* Items Table */}
      <div className="mt-4 sm:mt-6">
        <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3">
          {translations?.sampleItems || 'Sample Items'}
        </h3>
        {/* Table headers and subheaders as arrays */}
        {(() => {
          const tableHeaders = [
            translations?.srNo || 'Sr. No.',
            translations?.invoiceNumber || translations?.invoice || 'Invoice Id',
            translations?.marking || 'Marking',
            { label: translations?.boxesCount || 'Boxes Count', colSpan: 2 },
            { label: translations?.sampleQtyPerBox || 'Sample Quantity (Per Box)', colSpan: 2 },
          ];
          const subHeaders = [
            '',
            '',
            '',
            { label: translations?.outLabel || 'Out', className: 'text-center' },
            { label: translations?.inLabel || 'In', className: 'text-center' },
            { label: translations?.outLabel || 'Out', className: 'text-center' },
            { label: translations?.inLabel || 'In', className: 'text-center' },
            { label: translations?.totalInLabel || 'Total (In)', className: 'text-center' },
          ];
          return (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {tableHeaders.map((header, i) =>
                        typeof header === 'string' ? (
                          <TableHead key={i}>{header}</TableHead>
                        ) : (
                          <TableHead key={i} colSpan={header.colSpan}>
                            {header.label}
                          </TableHead>
                        )
                      )}
                    </TableRow>
                    <TableRow>
                      {subHeaders.map((header, i) =>
                        typeof header === 'string' ? (
                          <TableHead key={i}></TableHead>
                        ) : (
                          <TableHead key={i} className={header.className}>
                            {header.label}
                          </TableHead>
                        )
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cart.map((item, idx) => {
                      const cells = [
                        item?.srNo,
                        item?.invoiceId,
                        item?.marking,
                        item?.boxesOut,
                        // boxesIn input
                        <div key="boxesInCell" className="w-20 md:w-24 mx-auto">
                          <Input
                            type="number"
                            value={item?.boxesIn ?? ''}
                            onChange={(e) => handleItemChange(idx, 'boxesIn', e.target.value)}
                            placeholder={translations?.boxesInPlaceholder || 'Boxes In'}
                            min="0"
                            className="h-10 w-full text-center text-base bg-white text-gray-900 placeholder:text-gray-400 border-gray-300"
                          />
                          <div className="mt-1 text-center space-y-1">
                            {itemValidations[idx]?.stockInfo && (
                              <div className="text-xs text-gray-500">
                                {(translations?.sampleTakenTotalLabel || 'Total Sample taken') +
                                  ': '}{' '}
                                {itemValidations[idx]?.stockInfo?.sampleTaken || 0}
                              </div>
                            )}
                            {itemValidations[idx]?.boxesError && (
                              <div className="text-xs text-red-600">
                                {itemValidations[idx]?.boxesError}
                              </div>
                            )}
                          </div>
                        </div>,
                        item?.sampleQtyOut,
                        // sampleQtyIn input
                        <div key="sampleQtyInCell" className="w-20 md:w-24 mx-auto">
                          <Input
                            type="number"
                            step="0.01"
                            value={item?.sampleQtyIn ?? ''}
                            onChange={(e) => handleItemChange(idx, 'sampleQtyIn', e.target.value)}
                            placeholder={translations?.qtyInPlaceholder || 'Qty In'}
                            min="0"
                            className="h-10 w-full text-center text-base bg-white text-gray-900 placeholder:text-gray-400 border-gray-300"
                          />
                          <div className="mt-1 text-center space-y-1">
                            {itemValidations[idx]?.stockInfo && (
                              <div className="text-xs text-gray-500">
                                {(translations?.maxPerBoxLabel || 'Max per box') + ': '}{' '}
                                {itemValidations[idx]?.stockInfo?.availableSampleWeight || 0}
                              </div>
                            )}
                            {itemValidations[idx]?.sampleError && (
                              <div className="text-xs text-red-600">
                                {itemValidations[idx]?.sampleError}
                              </div>
                            )}
                          </div>
                        </div>,
                        // total cell
                        <span key="total" className="text-center">
                          {(() => {
                            const qty = Number(item?.boxesIn || 0);
                            const w = Number(item?.sampleQtyIn || 0);
                            return (qty * w).toFixed(2);
                          })()}
                        </span>,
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
                      <TableCell>{totalBoxesOut}</TableCell>
                      <TableCell>{totalBoxesIn}</TableCell>
                      <TableCell>{totalQtyOut}</TableCell>
                      <TableCell>{totalQtyIn}</TableCell>
                      <TableCell className="text-center">
                        {cart
                          .reduce(
                            (s, it) => s + Number(it.boxesIn || 0) * Number(it.sampleQtyIn || 0),
                            0
                          )
                          .toFixed(2)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden space-y-4">
                {cart.map((item, idx) => {
                  const totalIn = (
                    Number(item?.boxesIn || 0) * Number(item?.sampleQtyIn || 0)
                  ).toFixed(2);
                  return (
                    <div key={idx} className="border rounded-lg p-3 sm:p-4 bg-white shadow-sm">
                      <div className="flex justify-between items-start mb-3 pb-2 border-b">
                        <div>
                          <div className="text-xs text-gray-500">
                            {translations?.srNo || 'Sr. No.'}
                          </div>
                          <div className="font-semibold text-blue-600">#{item?.srNo}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">
                            {translations?.invoiceNumber || 'Invoice'}
                          </div>
                          <div className="font-medium text-sm">{item?.invoiceId}</div>
                        </div>
                      </div>

                      <div className="mb-3">
                        <div className="text-xs text-gray-500 mb-1">
                          {translations?.marking || 'Marking'}
                        </div>
                        <div className="font-semibold text-gray-900">{item?.marking}</div>
                      </div>

                      {/* Boxes Count Section */}
                      <div className="bg-blue-50 rounded-lg p-3 mb-3">
                        <div className="text-xs font-semibold text-blue-700 mb-2">
                          {translations?.boxesCount || 'Boxes Count'}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <div className="text-xs text-gray-600 mb-1">
                              {translations?.outLabel || 'Out'}
                            </div>
                            <div className="font-medium text-gray-900">{item?.boxesOut}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-600 mb-1">
                              {translations?.inLabel || 'In'}
                            </div>
                            <Input
                              type="number"
                              value={item?.boxesIn ?? ''}
                              onChange={(e) => handleItemChange(idx, 'boxesIn', e.target.value)}
                              placeholder={translations?.boxesInPlaceholder || 'Boxes In'}
                              min="0"
                              className="h-9 text-sm"
                            />
                            {itemValidations[idx]?.stockInfo && (
                              <div className="text-xs text-gray-500 mt-1">
                                {(translations?.sampleTakenTotalLabel || 'Total Sample taken') +
                                  ': '}{' '}
                                {itemValidations[idx]?.stockInfo?.sampleTaken || 0}
                              </div>
                            )}
                            {itemValidations[idx]?.boxesError && (
                              <div className="text-xs text-red-600 mt-1">
                                {itemValidations[idx]?.boxesError}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Sample Quantity Section */}
                      <div className="bg-green-50 rounded-lg p-3 mb-3">
                        <div className="text-xs font-semibold text-green-700 mb-2">
                          {translations?.sampleQtyPerBox || 'Sample Quantity (Per Box)'}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <div className="text-xs text-gray-600 mb-1">
                              {translations?.outLabel || 'Out'}
                            </div>
                            <div className="font-medium text-gray-900">{item?.sampleQtyOut}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-600 mb-1">
                              {translations?.inLabel || 'In'}
                            </div>
                            <Input
                              type="number"
                              step="0.01"
                              value={item?.sampleQtyIn ?? ''}
                              onChange={(e) => handleItemChange(idx, 'sampleQtyIn', e.target.value)}
                              placeholder={translations?.qtyInPlaceholder || 'Qty In'}
                              min="0"
                              className="h-9 text-sm"
                            />
                            {itemValidations[idx]?.stockInfo && (
                              <div className="text-xs text-gray-500 mt-1">
                                {(translations?.maxPerBoxLabel || 'Max per box') + ': '}{' '}
                                {itemValidations[idx]?.stockInfo?.availableSampleWeight || 0}
                              </div>
                            )}
                            {itemValidations[idx]?.sampleError && (
                              <div className="text-xs text-red-600 mt-1">
                                {itemValidations[idx]?.sampleError}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Total */}
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-xs font-semibold text-gray-700">
                          {translations?.totalInLabel || 'Total (In)'}:
                        </span>
                        <span className="text-base font-bold text-green-600">{totalIn}</span>
                      </div>
                    </div>
                  );
                })}

                {/* Mobile Total Summary */}
                {cart.length > 0 && (
                  <div className="bg-gray-100 rounded-lg p-3 sm:p-4">
                    <div className="text-sm font-semibold text-gray-700 mb-3">
                      {translations?.total || 'Total'}:
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-xs text-gray-600">
                          {translations?.boxesCount || 'Boxes'} ({translations?.outLabel || 'Out'}):
                        </div>
                        <div className="font-semibold text-gray-900">{totalBoxesOut}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">
                          {translations?.boxesCount || 'Boxes'} ({translations?.inLabel || 'In'}):
                        </div>
                        <div className="font-semibold text-blue-600">{totalBoxesIn}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">
                          {translations?.sampleQtyPerBox || 'Sample Qty'} (
                          {translations?.outLabel || 'Out'}):
                        </div>
                        <div className="font-semibold text-gray-900">{totalQtyOut}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600">
                          {translations?.sampleQtyPerBox || 'Sample Qty'} (
                          {translations?.inLabel || 'In'}):
                        </div>
                        <div className="font-semibold text-blue-600">{totalQtyIn}</div>
                      </div>
                      <div className="col-span-2 pt-2 border-t border-gray-300">
                        <div className="text-xs text-gray-600">
                          {translations?.totalInLabel || 'Total (In)'}:
                        </div>
                        <div className="font-bold text-green-600 text-lg">
                          {cart
                            .reduce(
                              (s, it) => s + Number(it.boxesIn || 0) * Number(it.sampleQtyIn || 0),
                              0
                            )
                            .toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          );
        })()}
      </div>

      {/* Note Field */}
      <div className="mt-4 sm:mt-6">
        <label className="block text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
          {translations?.noteOptional || 'Note (Optional)'}
        </label>
        <Input
          placeholder={
            translations?.inwardNoteHint ||
            'Enter note about quantity differences, observations, or any remarks...'
          }
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            clearSavedReceiptNo();
          }}
          className="w-full text-sm sm:text-base"
        />
        <p className="text-xs text-gray-500 mt-1">
          {translations?.inwardNoteHint ||
            'Use this field to document any discrepancies, quality observations, or special conditions during the return process.'}
        </p>
      </div>

      {/* Review & Save Button */}
      <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-4 sm:mt-6">
        <Button variant="secondary" className="w-full sm:w-auto text-sm sm:text-base">
          <X className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> {translations?.cancel || 'Cancel'}
        </Button>
        <Button
          variant="default"
          onClick={() => setReviewOpen(true)}
          disabled={cart.length === 0 || hasValidationErrors}
          className="w-full sm:w-auto text-sm sm:text-base"
        >
          <Save className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />{' '}
          {translations?.reviewSubmit || 'Review & Save'}
        </Button>
      </div>

      {/* Review Dialog */}
      <CustomReviewOrderDialog
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        receiptData={{
          receiptNo,
          traderName,
          address,
          from,
          vehicleNo,
          outwardReceiptNo,
          poc,
          mobileNumber,
          note,
        }}
        cart={cart.map((item) => ({
          type: item?.invoiceId,
          marking: item?.marking,
          quantity: Number(item?.boxesIn || 0),
          weight: Number(item?.sampleQtyIn || 0),
          totalWeight: Number(item?.boxesIn || 0) * Number(item?.sampleQtyIn || 0),
          note: `Out: ${item?.boxesOut} boxes, ${item?.sampleQtyOut} qty`,
        }))}
        onSubmit={handleSaveReceipt}
        onEdit={() => {}} // No edit functionality for this view
        translations={translations}
        isSubmitting={isSaving}
      />

      {/* Custom Success Dialog with Download and Print buttons */}
      {showSuccessDialog && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-3 sm:p-4"
          onClick={(e) => {
            // Close dialog when clicking overlay
            if (e.target === e.currentTarget) {
              setShowSuccessDialog(false);
              setSavedReceiptNo('');
              setReceiptData(null);
            }
          }}
        >
          <div
            className="bg-white max-w-md w-full shadow-2xl relative rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-6 text-center">
              <div className="text-green-600 text-4xl sm:text-5xl mb-3 sm:mb-4">🎉</div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                {translations?.orderSubmittedSuccess || 'Order Submitted Successfully!'}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                {translations?.inwardReceiptGenerated ||
                  'Your sample inward receipt has been generated'}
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
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowSuccessDialog(false);
                  setSavedReceiptNo('');
                  setReceiptData(null);
                }}
                className="w-full text-sm sm:text-base"
                type="button"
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
