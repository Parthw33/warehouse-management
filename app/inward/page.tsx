'use client';

import { useState, useEffect, useRef, useCallback, useTransition, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';
import English from '@/lib/i18n/form-translations/English';
import Hindi from '@/lib/i18n/form-translations/Hindi';
import Marathi from '@/lib/i18n/form-translations/Marathi';
import { useSession } from 'next-auth/react';
import { submitInwardOrder } from '@/app/actions/inwardActions';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { Users } from 'lucide-react';
import { LaborAssignmentDialog } from '@/components/labor/LaborAssignmentDialog';
import {
  InwardTable,
  CustomerInfoForm,
  AddItemDialog,
  ReviewOrderDialog,
  SuccessNotification,
  OrderDetails,
  LoadingOverlay,
  PrintReceipt,
} from './components';

const ITEM_TYPES = ['Electronics', 'Furniture', 'Tools', 'Other'];

const getToday = () => new Date().toISOString().slice(0, 10);

export default function InwardEntryPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations =
    preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;

  // Form states
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [date, setDate] = useState(getToday());
  const [selectedWarehouse, setSelectedWarehouse] = useState<any>(null);

  // Loading and submission states
  const [isPending, startTransition] = useTransition();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [isLoadingOverlayVisible, setIsLoadingOverlayVisible] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Item form
  const [itemForm, setItemForm] = useState({
    type: ITEM_TYPES[0],
    marking: '',
    quantity: '',
    weight: '',
    note: '',
  });
  const [itemFormError, setItemFormError] = useState('');

  // Cart
  const [cart, setCart] = useState<any[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  // Invoice and messages
  const [invoiceNumber, setInvoiceNumber] = useState<string | null>(null);
  const [submittedInwardId, setSubmittedInwardId] = useState<string | null>(null);
  const orderDetailsRef = useRef<HTMLDivElement>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // State to track if we should show only the order details
  const [showOnlyOrderDetails, setShowOnlyOrderDetails] = useState(false);

  // Labor assignment dialog
  const [laborAssignmentOpen, setLaborAssignmentOpen] = useState(false);

  // Search and pagination for cart display
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Success banner state
  const [showFlashMessage, setShowFlashMessage] = useState(false);

  // New state for marking manually edited
  const [markingManuallyEdited, setMarkingManuallyEdited] = useState(false);
  const [marking, setMarking] = useState('');

  // Load active warehouse on component mount - memoized
  const loadActiveWarehouse = useCallback(async () => {
    try {
      const result = await getActiveWarehouse();
      if (result.success && result.warehouse) {
        setSelectedWarehouse(result.warehouse);
      }
    } catch (error) {
      console.error('Error loading active warehouse:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load warehouse information',
      });
    }
  }, [toast]);

  useEffect(() => {
    loadActiveWarehouse();
  }, [loadActiveWarehouse]);

  // State for the Add Item dialog
  const [itemMarkingManuallyEdited, setItemMarkingManuallyEdited] = useState(false);

  // Validation helpers
  const validateMobile = (val: string) => {
    if (!/^[6-9]\d{9}$/.test(val)) return 'Enter a valid 10-digit mobile starting with 6-9';
    return '';
  };

  const validateItem = (item: typeof itemForm) => {
    if (!item.marking || item.marking.length > 100) return 'Marking required, max 100 chars';
    if (!/^[a-zA-Z0-9 ]*$/.test(item.marking)) return 'Marking must be alphanumeric';
    if (
      !item.quantity ||
      isNaN(Number(item.quantity)) ||
      Number(item.quantity) <= 0 ||
      !Number.isInteger(Number(item.quantity))
    )
      return 'Quantity must be a positive integer';
    if (!item.weight || isNaN(Number(item.weight)) || Number(item.weight) <= 0)
      return 'Weight must be a positive number';
    if (item.note && item.note.length > 250) return 'Note max 250 chars';
    return '';
  };

  // Handlers
  const handleAddItem = () => {
    const err = validateItem(itemForm);
    if (err) {
      setItemFormError(err);
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: err,
      });
      return;
    }
    const newItem = {
      ...itemForm,
      quantity: Number(itemForm.quantity),
      weight: Number(itemForm.weight),
      totalWeight: Number(itemForm.quantity) * Number(itemForm.weight),
    };
    if (editIndex !== null) {
      const updated = [...cart];
      updated[editIndex] = newItem;
      setCart(updated);
      setEditIndex(null);
    } else {
      setCart([...cart, newItem]);
    }
    setItemForm({ type: ITEM_TYPES[0], marking: '', quantity: '', weight: '', note: '' });
    setItemFormError('');
    setDialogOpen(false);
    setItemMarkingManuallyEdited(false);
  };

  const handleEdit = (idx: number) => {
    const actualIndex = idx + (currentPage - 1) * itemsPerPage;
    const actualItem = filteredCart?.[actualIndex];
    const originalIndex = cart?.findIndex(
      (item) =>
        item?.type === actualItem?.type &&
        item?.marking === actualItem?.marking &&
        item?.quantity === actualItem?.quantity &&
        item?.weight === actualItem?.weight
    );

    if (originalIndex !== undefined && originalIndex !== -1) {
      setItemForm(cart[originalIndex]);
      setEditIndex(originalIndex);
      setDialogOpen(true);
      setSuccessMsg(null);
    }
  };

  const handleDelete = (idx: number) => {
    const actualIndex = idx + (currentPage - 1) * itemsPerPage;
    const actualItem = filteredCart?.[actualIndex];
    const originalIndex = cart?.findIndex(
      (item) =>
        item?.type === actualItem?.type &&
        item?.marking === actualItem?.marking &&
        item?.quantity === actualItem?.quantity &&
        item?.weight === actualItem?.weight
    );

    if (originalIndex !== undefined && originalIndex !== -1) {
      setCart(cart?.filter((_, i) => i !== originalIndex));
      toast({
        title: 'Item Removed',
        description: 'Item has been removed from cart',
      });
      setSuccessMsg('Item removed');
    }
  };

  const handleDialogSubmit = async () => {
    setIsSubmitting(true);
    const mobErr = validateMobile(mobile);
    if (mobErr) {
      setMobileError(mobErr);
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: mobErr,
      });
      setIsSubmitting(false);
      return;
    }
    if (!name.trim()) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Name is required',
      });
      setIsSubmitting(false);
      return;
    }
    if (cart?.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Add at least one item',
      });
      setIsSubmitting(false);
      return;
    }
    if (!selectedWarehouse) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'No active warehouse found. Please contact administrator.',
      });
      setIsSubmitting(false);
      return;
    }
    setReviewDialogOpen(false);
    // Show loading overlay
    setIsLoadingOverlayVisible(true);
    setSubmissionError(null);

    const data = {
      customerName: name,
      mobile,
      inwardDate: date,
      items: cart,
      warehouseId: selectedWarehouse?.id,
    };
    let result;
    try {
      // Use server action instead of API endpoint
      result = await submitInwardOrder(data);

      if (result?.success) {
        setInvoiceNumber(result?.data?.invoiceNumber || null);
        setSubmittedInwardId(result?.data?.id || null);
        setShowFlashMessage(true);
        setTimeout(() => setShowFlashMessage(false), 10000);

        // Calculate total boxes for labor assignment
        const totalBoxes = cart.reduce((sum, item) => sum + item.quantity, 0);

        // Show labor assignment dialog if there are boxes
        if (totalBoxes > 0 && result?.data?.id) {
          setTimeout(() => {
            setLaborAssignmentOpen(true);
          }, 1500);
        }

        toast({
          title: 'Order Submitted Successfully!',
          description: `Invoice Number: ${result.data?.invoiceNumber}`,
          duration: 5000,
        });
        setItemForm({ type: ITEM_TYPES[0], marking: '', quantity: '', weight: '', note: '' });
        setEditIndex(null);
        setMobileError('');
        setItemFormError('');
        setSuccessMsg(null);
        setErrorMsg(null);
        setDialogOpen(false);
        setSearch('');
        setCurrentPage(1);
        setMarkingManuallyEdited(false);
        setMarking('');
        setItemMarkingManuallyEdited(false);

        // Show only the order details after successful submission
        setShowOnlyOrderDetails(true);
      } else {
        // Set error message for the loading overlay
        setSubmissionError(result.error || 'Failed to save order');
        // Show error toast
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error || 'Failed to save order',
        });
        // Keep the loading overlay visible but with error state
        setTimeout(() => {
          setIsLoadingOverlayVisible(false);
          setSubmissionError(null);
        }, 3000); // Hide error overlay after 3 seconds
      }
    } catch (error) {
      // Set error message for the loading overlay
      setSubmissionError('Network or server error. Please try again.');
      // Show error toast
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Network or server error',
      });
      // Keep the loading overlay visible but with error state
      setTimeout(() => {
        setIsLoadingOverlayVisible(false);
        setSubmissionError(null);
      }, 3000); // Hide error overlay after 3 seconds
    } finally {
      setIsSubmitting(false);
      // Only hide loading overlay on success
      // Error cases are handled with timeout in their respective blocks
      if (!submissionError && !result?.error) {
        setIsLoadingOverlayVisible(false);
      }
    }
  };

  const handleReset = () => {
    setMobile('');
    setName('');
    setDate(getToday());
    setCart([]);
    setInvoiceNumber(null);
    setItemForm({ type: ITEM_TYPES[0], marking: '', quantity: '', weight: '', note: '' });
    setEditIndex(null);
    setMobileError('');
    setItemFormError('');
    setSuccessMsg(null);
    setErrorMsg(null);
    setDialogOpen(false);
    setShowFlashMessage(false);
    setSearch('');
    setCurrentPage(1);
    setMarkingManuallyEdited(false);
    setMarking('');
    setItemMarkingManuallyEdited(false);
    setShowOnlyOrderDetails(false);
    toast({
      title: 'Form Reset',
      description: 'All fields have been reset',
    });
  };

  // Handler for creating a new inward entry
  const handleNewInward = () => {
    handleReset();
  };

  // Handler for printing the invoice
  const handlePrintInvoice = () => {
    // Implement print functionality here
    window.print();
    toast({
      title: 'Print',
      description: 'Printing invoice...',
    });
  };

  const handleResetForm = () => {
    setItemForm({ type: ITEM_TYPES[0], marking: '', quantity: '', weight: '', note: '' });
    setEditIndex(null);
    setItemFormError('');
    setItemMarkingManuallyEdited(false);
  };

  // Filtered and paginated items for the cart table with null checks
  const filteredCart =
    cart?.filter(
      (item) =>
        item?.type?.toLowerCase()?.includes(search.toLowerCase()) ||
        item?.marking?.toLowerCase()?.includes(search.toLowerCase()) ||
        String(item?.quantity)?.includes(search) ||
        String(item?.weight)?.includes(search) ||
        (item?.note && item.note.toLowerCase().includes(search.toLowerCase()))
    ) || [];

  const totalPages = Math.ceil(filteredCart?.length / itemsPerPage) || 1;
  const paginatedCart =
    filteredCart?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage) || [];

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const handleItemFormKeyDown = (e: React.KeyboardEvent, field: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (field === 'marking') {
        // Focus next field - this will be handled by the component
      } else if (field === 'quantity') {
        // Focus next field - this will be handled by the component
      } else if (field === 'weight') {
        // Focus next field - this will be handled by the component
      } else if (field === 'note') handleAddItem();
    }
  };

  const handleMobileChange = (value: string, error: string) => {
    setMobile(value);
    setMobileError(error);
  };

  const handleNameChange = (value: string) => {
    setName(value);
  };

  const handleDateChange = (value: string) => {
    setDate(value);
  };

  return (
    <div className="space-y-6">
      {/* Loading Overlay */}
      {isLoadingOverlayVisible && (
        <LoadingOverlay isError={!!submissionError} errorMessage={submissionError || undefined} />
      )}

      {!showOnlyOrderDetails ? (
        <>
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{translations?.inwardTitle}</h1>
              <p className="text-sm text-gray-500">{translations?.addInboundDetails}</p>
            </div>
          </div>

          {/* Success Notification */}
          <SuccessNotification
            show={showFlashMessage}
            invoiceNumber={invoiceNumber}
            onClose={() => {
              setShowFlashMessage(false);
              // Add a small delay to ensure the DOM has updated
              setTimeout(() => {
                if (orderDetailsRef.current) {
                  orderDetailsRef.current.scrollIntoView({ behavior: 'smooth' });
                }
              }, 100);
            }}
          />

          {/* Customer Information Form */}
          <CustomerInfoForm
            mobile={mobile}
            name={name}
            date={date}
            mobileError={mobileError}
            onMobileChange={handleMobileChange}
            onNameChange={handleNameChange}
            onDateChange={handleDateChange}
            translations={translations}
            validateMobile={validateMobile}
          />

          {/* Add Item Dialog */}
          <div className="mb-6">
            <AddItemDialog
              open={dialogOpen}
              onOpenChange={setDialogOpen}
              itemForm={itemForm}
              setItemForm={setItemForm}
              itemFormError={itemFormError}
              editIndex={editIndex}
              name={name}
              mobile={mobile}
              mobileError={mobileError}
              onAddItem={handleAddItem}
              onResetForm={handleResetForm}
              handleItemFormKeyDown={handleItemFormKeyDown}
              itemMarkingManuallyEdited={itemMarkingManuallyEdited}
              setItemMarkingManuallyEdited={setItemMarkingManuallyEdited}
              translations={translations}
              itemTypes={ITEM_TYPES}
            />
          </div>

          {/* Items Table */}
          <div className="mb-6">
            <h4 className="font-semibold text-lg text-gray-900 mb-2">{translations?.items}</h4>
            <InwardTable
              items={paginatedCart}
              search={search}
              onSearchChange={setSearch}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => setCurrentPage(Math.max(1, Math.min(page, totalPages)))}
              onEdit={handleEdit}
              onDelete={handleDelete}
              translations={translations}
            />
          </div>

          {/* Review and Submit */}
          <div className="flex gap-4 mb-4">
            <ReviewOrderDialog
              open={reviewDialogOpen}
              onOpenChange={setReviewDialogOpen}
              name={name}
              mobile={mobile}
              date={date}
              cart={cart}
              onSubmit={handleDialogSubmit}
              onEdit={handleEdit}
              translations={translations}
              isSubmitting={isSubmitting}
            />
            <Button variant="outline" onClick={handleReset} disabled={isSubmitting}>
              {translations?.resetAll}
            </Button>
          </div>

          {/* Order Details (hidden until submission) */}
          {invoiceNumber && (
            <>
              <OrderDetails
                ref={orderDetailsRef}
                invoiceNumber={invoiceNumber}
                cart={cart}
                translations={translations}
              />

              {/* Print Receipt Button */}
              <div className="mt-4 flex justify-end">
                <PrintReceipt
                  invoiceNumber={invoiceNumber}
                  customerName={name}
                  customerMobile={mobile}
                  date={date}
                  warehouseName={selectedWarehouse?.name || 'Warehouse'}
                  warehouseLocation={selectedWarehouse?.location}
                  warehouseGstin={selectedWarehouse?.gstin}
                  warehouseContact={selectedWarehouse?.contactNumber}
                  cart={cart}
                  translations={translations}
                />
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {translations?.orderDetails || 'Order Details'}
              </h1>
              <p className="text-sm text-gray-500">
                {translations?.viewOrderDetails || 'View your order details below'}
              </p>
            </div>
          </div>

          {/* Only Order Details */}
          <OrderDetails
            ref={orderDetailsRef}
            invoiceNumber={invoiceNumber}
            cart={cart}
            translations={translations}
            onNewInward={handleNewInward}
          />

          {/* Print Receipt Button */}
          <div className="mt-4 flex justify-end gap-2">
            {submittedInwardId && (
              <Button variant="outline" onClick={() => setLaborAssignmentOpen(true)}>
                <Users className="h-4 w-4 mr-2" />
                Assign Labors
              </Button>
            )}
            <PrintReceipt
              invoiceNumber={invoiceNumber || ''}
              customerName={name}
              customerMobile={mobile}
              date={date}
              warehouseName={selectedWarehouse?.name || 'Warehouse'}
              warehouseLocation={selectedWarehouse?.location}
              warehouseGstin={selectedWarehouse?.gstin}
              warehouseContact={selectedWarehouse?.contactNumber}
              cart={cart}
              translations={translations}
            />
          </div>
        </>
      )}

      {/* Labor Assignment Dialog */}
      {submittedInwardId && invoiceNumber && (
        <LaborAssignmentDialog
          open={laborAssignmentOpen}
          onOpenChange={setLaborAssignmentOpen}
          operationType="inward"
          operationId={submittedInwardId}
          operationRef={invoiceNumber}
          totalBoxes={cart.reduce((sum, item) => sum + item.quantity, 0)}
          required={true}
          onSuccess={() => {
            toast({
              title: 'Success',
              description: 'Labors assigned successfully',
            });
            setLaborAssignmentOpen(false);
          }}
        />
      )}
    </div>
  );
}
