'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { InlineLoader } from '@/components/ui/global-loader';
import { toast } from 'sonner';
import { invalidateWarehouseCache } from '@/lib/warehouseCache';

import type { User, Warehouses, Chamber, RangeValue } from '@/types/warehouse';

interface WarehouseFormProps {
  users?: User[];
  initialData?: Warehouses;
  onSubmit: (formData: FormData) => Promise<{ success?: boolean; error?: string }>;
  onCancel: () => void;
}

export function WarehouseForm({ users = [], initialData, onSubmit, onCancel }: WarehouseFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [chambers, setChambers] = useState<Chamber[]>(
    initialData?.chambers ? [...initialData.chambers] : []
  );
  const [contactError, setContactError] = useState('');
  const [chamberErrors, setChamberErrors] = useState<{
    [key: number]: { [field: string]: string };
  }>({});

  const handleAddChamber = () => {
    setChambers([
      ...chambers,
      {
        name: `Chamber ${chambers.length + 1}`,
        xDimension: { type: 'number', from: 0, to: 0 },
        yDimension: { type: 'number', from: 0, to: 0 },
        floor: 1,
        approxCapacity: null,
      },
    ]);
  };

  const handleRemoveChamber = (idx: number) => {
    setChambers(chambers.filter((_, i) => i !== idx));
  };

  const handleChamberChange = (idx: number, field: keyof Chamber, value: any) => {
    setChambers(
      chambers.map((chamber, i) => (i === idx ? { ...chamber, [field]: value } : chamber))
    );
  };

  const handleRangeChange = (
    idx: number,
    axis: 'xDimension' | 'yDimension',
    subfield: keyof RangeValue,
    value: string | number
  ) => {
    setChambers(
      chambers.map((chamber, i) =>
        i === idx
          ? {
              ...chamber,
              [axis]: {
                ...chamber[axis],
                [subfield]: value,
                type: subfield === 'type' ? (value as 'string' | 'number') : chamber[axis].type,
                // Clear numeric values when switching to string type
                ...(subfield === 'type' &&
                  value === 'string' && {
                    from: '',
                    to: '',
                  }),
                ...(subfield === 'type' &&
                  value === 'number' && {
                    from: 0,
                    to: 0,
                  }),
              },
            }
          : chamber
      )
    );
  };

  const [formErrors, setFormErrors] = useState<{ [field: string]: string }>({});

  const validateForm = () => {
    const errors: { [field: string]: string } = {};
    let hasErrors = false;

    // Get form data
    const form = document.querySelector('form') as HTMLFormElement;
    if (!form) return false;

    const formData = new FormData(form);

    // Validate warehouse name
    const name = formData.get('name') as string;
    if (!name || name.trim() === '') {
      errors.name = 'Warehouse name is required';
      hasErrors = true;
    }

    // Validate GSTIN
    const gstin = formData.get('gstin') as string;
    if (!gstin || gstin.trim() === '') {
      errors.gstin = 'GSTIN number is required';
      hasErrors = true;
    }

    // Validate registration number
    const registrationNumber = formData.get('registrationNumber') as string;
    if (!registrationNumber || registrationNumber.trim() === '') {
      errors.registrationNumber = 'Warehouse registration number is required';
      hasErrors = true;
    }

    // Validate location
    const location = formData.get('location') as string;
    if (!location || location.trim() === '') {
      errors.location = 'Address is required';
      hasErrors = true;
    }

    // Validate capacity
    const capacity = formData.get('capacity') as string;
    if (!capacity || capacity.trim() === '') {
      errors.capacity = 'Capacity is required';
      hasErrors = true;
    }

    setFormErrors(errors);
    return !hasErrors;
  };

  const validateChambers = () => {
    const errors: { [key: number]: { [field: string]: string } } = {};
    let hasErrors = false;

    chambers.forEach((chamber, idx) => {
      const chamberError: { [field: string]: string } = {};

      // Validate chamber name
      if (!chamber.name || chamber.name.trim() === '') {
        chamberError.name = 'Chamber name is required';
        hasErrors = true;
      }

      // Validate floor
      if (!chamber.floor || chamber.floor < 1) {
        chamberError.floor = 'Floor must be at least 1';
        hasErrors = true;
      }

      // Validate X dimension
      if (!chamber.xDimension.from || chamber.xDimension.from === '') {
        chamberError.xFrom = 'X dimension "from" value is required';
        hasErrors = true;
      }
      if (!chamber.xDimension.to || chamber.xDimension.to === '') {
        chamberError.xTo = 'X dimension "to" value is required';
        hasErrors = true;
      }

      // Validate Y dimension
      if (!chamber.yDimension.from || chamber.yDimension.from === '') {
        chamberError.yFrom = 'Y dimension "from" value is required';
        hasErrors = true;
      }
      if (!chamber.yDimension.to || chamber.yDimension.to === '') {
        chamberError.yTo = 'Y dimension "to" value is required';
        hasErrors = true;
      }

      // Validate Approx Chamber Capacity (optional, but if present must be > 0)
      if (
        chamber.approxCapacity !== undefined &&
        chamber.approxCapacity !== null &&
        String(chamber.approxCapacity).trim() !== ''
      ) {
        const approxCap = Number(chamber.approxCapacity);
        if (isNaN(approxCap) || approxCap <= 0) {
          chamberError.approxCapacity = 'Approx Chamber Capacity must be a positive number';
          hasErrors = true;
        }
      }

      if (Object.keys(chamberError).length > 0) {
        errors[idx] = chamberError;
      }
    });

    setChamberErrors(errors);
    return !hasErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    setIsLoading(true);

    // Form validation
    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    // Phone number validation
    const form = e.currentTarget;
    const contactNumber = form.contactNumber.value;
    if (!/^\d{10}$/.test(contactNumber)) {
      setContactError('Enter a 10 digits number.');
      setIsLoading(false);
      return;
    } else {
      setContactError('');
    }

    // Chamber validation
    if (!validateChambers()) {
      setIsLoading(false);
      return;
    }

    try {
      const formData = new FormData(e.currentTarget);
      formData.set('chambers', JSON.stringify(chambers));
      formData.set('isActive', String(isActive));

      const result = await onSubmit(formData);

      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(
          initialData?.id ? 'Warehouse updated successfully' : 'Warehouse created successfully'
        );

        // Invalidate warehouse cache to force fresh data on next fetch
        invalidateWarehouseCache();

        // Trigger header refresh to update active warehouse name (legacy support)
        if (typeof window !== 'undefined' && (window as any).refreshActiveWarehouse) {
          (window as any).refreshActiveWarehouse();
        }

        onCancel(); //Close form on success
      }
    } catch (error) {
      console.error('Submit error:', error); //Added error logging
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData?.id ? 'Edit Warehouse' : 'Create Warehouse'}</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit} action="#" method="post">
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Warehouse Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="Enter warehouse name"
              defaultValue={initialData?.name}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gstin">GSTIN Number *</Label>
            <Input
              id="gstin"
              name="gstin"
              placeholder="Enter GSTIN number"
              defaultValue={initialData?.gstin || ''}
              className={formErrors.gstin ? 'border-red-500' : ''}
            />
            {formErrors.gstin && <p className="text-red-500 text-xs mt-1">{formErrors.gstin}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="registrationNumber">Warehouse Registration Number *</Label>
            <Input
              id="registrationNumber"
              name="registrationNumber"
              placeholder="Enter registration number"
              defaultValue={initialData?.registrationNumber || ''}
              className={formErrors.registrationNumber ? 'border-red-500' : ''}
            />
            {formErrors.registrationNumber && (
              <p className="text-red-500 text-xs mt-1">{formErrors.registrationNumber}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Address *</Label>
            <Input
              id="location"
              name="location"
              placeholder="Enter warehouse address"
              defaultValue={initialData?.location || ''}
              className={formErrors.location ? 'border-red-500' : ''}
            />
            {formErrors.location && (
              <p className="text-red-500 text-xs mt-1">{formErrors.location}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactNumber">Contact Number *</Label>
            <Input
              id="contactNumber"
              name="contactNumber"
              placeholder="Enter contact number"
              defaultValue={initialData?.contactNumber || ''}
              maxLength={10}
              minLength={10}
              pattern="\d{10}"
              required
              className={formErrors.contactNumber ? 'border-red-500' : ''}
            />
            {contactError && <p className="text-red-500 text-xs mt-1">{contactError}</p>}
            {formErrors.contactNumber && (
              <p className="text-red-500 text-xs mt-1">{formErrors.contactNumber}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="capacity">Capacity *</Label>
            <Input
              id="capacity"
              name="capacity"
              type="number"
              placeholder="Enter warehouse capacity"
              defaultValue={initialData?.capacity || ''}
              className={formErrors.capacity ? 'border-red-500' : ''}
            />
            {formErrors.capacity && (
              <p className="text-red-500 text-xs mt-1">{formErrors.capacity}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Enter warehouse description"
              defaultValue={initialData?.description || ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="managerId">Warehouse Manager</Label>
            <Select name="managerId" defaultValue={initialData?.managerId || 'no-manager'}>
              <SelectTrigger>
                <SelectValue placeholder="Select a manager" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="no-manager">No Manager</SelectItem>
                {(users as any[])
                  ?.filter((user) => user?.role === 'manager')
                  ?.map((user) => (
                    <SelectItem key={user?.id} value={user?.id}>
                      {user?.name} ({user?.email})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/*Always show isActive switch, with proper state management */}
          <div className="flex items-center space-x-2">
            <Switch id="isActive" checked={isActive} onCheckedChange={setIsActive} />
            <Label htmlFor="isActive">Active</Label>
          </div>

          {/* Chambers Dynamic List */}
          <div className="space-y-4">
            <Label className="text-base px-2">Chambers</Label>
            {chambers.map((chamber, idx) => (
              <Card key={idx} className="border rounded-2xl shadow-sm">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg font-medium">Chamber {idx + 1}</CardTitle>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRemoveChamber(idx)}
                    >
                      Remove
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor={`chamber-floor-${idx}`}>Floor *</Label>
                    <Input
                      id={`chamber-floor-${idx}`}
                      type="number"
                      min={1}
                      value={chamber?.floor || 1}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        handleChamberChange(idx, 'floor', Number(e.target.value))
                      }
                      placeholder="Enter Floor"
                      className={chamberErrors[idx]?.floor ? 'border-red-500' : ''}
                    />
                    {chamberErrors[idx]?.floor && (
                      <p className="text-red-500 text-xs mt-1">{chamberErrors[idx].floor}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor={`chamber-name-${idx}`}>Chamber Name *</Label>
                    <Input
                      id={`chamber-name-${idx}`}
                      value={chamber?.name || ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        handleChamberChange(idx, 'name', e.target.value)
                      }
                      placeholder="Chamber Name"
                      className={chamberErrors[idx]?.name ? 'border-red-500' : ''}
                    />
                    {chamberErrors[idx]?.name && (
                      <p className="text-red-500 text-xs mt-1">{chamberErrors[idx].name}</p>
                    )}
                  </div>

                  {/* X Dimension */}
                  <div className="col-span-1 md:col-span-2">
                    <Label>X Dimension Type *</Label>
                    <Select
                      value={chamber?.xDimension?.type || 'number'}
                      onValueChange={(value: string) =>
                        handleRangeChange(idx, 'xDimension', 'type', value as 'string' | 'number')
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select X Range Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="string">String</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                      </SelectContent>
                    </Select>

                    {chamber?.xDimension?.type && (
                      <div className="mt-2 space-y-2">
                        <div className="flex gap-2 items-center">
                          <div className="flex-1">
                            <Input
                              id={`chamber-x-from-${idx}`}
                              type={chamber?.xDimension?.type === 'number' ? 'number' : 'text'}
                              min={chamber?.xDimension?.type === 'number' ? 0 : undefined}
                              value={chamber?.xDimension?.from || ''}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                handleRangeChange(idx, 'xDimension', 'from', e.target.value)
                              }
                              placeholder="From"
                              className={chamberErrors[idx]?.xFrom ? 'border-red-500' : ''}
                            />
                            {chamberErrors[idx]?.xFrom && (
                              <p className="text-red-500 text-xs mt-1">
                                {chamberErrors[idx].xFrom}
                              </p>
                            )}
                          </div>
                          <span>-</span>
                          <div className="flex-1">
                            <Input
                              id={`chamber-x-to-${idx}`}
                              type={chamber?.xDimension?.type === 'number' ? 'number' : 'text'}
                              min={chamber?.xDimension?.type === 'number' ? 0 : undefined}
                              value={chamber?.xDimension?.to || ''}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                handleRangeChange(idx, 'xDimension', 'to', e.target.value)
                              }
                              placeholder="To"
                              className={chamberErrors[idx]?.xTo ? 'border-red-500' : ''}
                            />
                            {chamberErrors[idx]?.xTo && (
                              <p className="text-red-500 text-xs mt-1">{chamberErrors[idx].xTo}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Y Dimension */}
                  <div className="col-span-1 md:col-span-2">
                    <Label>Y Dimension Type *</Label>
                    <Select
                      value={chamber?.yDimension?.type || 'number'}
                      onValueChange={(value: string) =>
                        handleRangeChange(idx, 'yDimension', 'type', value as 'string' | 'number')
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Y Range Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="string">String</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                      </SelectContent>
                    </Select>

                    {chamber?.yDimension?.type && (
                      <div className="mt-2 space-y-2">
                        <div className="flex gap-2 items-center">
                          <div className="flex-1">
                            <Input
                              id={`chamber-y-from-${idx}`}
                              type={chamber?.yDimension?.type === 'number' ? 'number' : 'text'}
                              min={chamber?.yDimension?.type === 'number' ? 0 : undefined}
                              value={chamber?.yDimension?.from || ''}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                handleRangeChange(idx, 'yDimension', 'from', e.target.value)
                              }
                              placeholder="From"
                              className={chamberErrors[idx]?.yFrom ? 'border-red-500' : ''}
                            />
                            {chamberErrors[idx]?.yFrom && (
                              <p className="text-red-500 text-xs mt-1">
                                {chamberErrors[idx].yFrom}
                              </p>
                            )}
                          </div>
                          <span>-</span>
                          <div className="flex-1">
                            <Input
                              id={`chamber-y-to-${idx}`}
                              type={chamber?.yDimension?.type === 'number' ? 'number' : 'text'}
                              min={chamber?.yDimension?.type === 'number' ? 0 : undefined}
                              value={chamber?.yDimension?.to || ''}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                handleRangeChange(idx, 'yDimension', 'to', e.target.value)
                              }
                              placeholder="To"
                              className={chamberErrors[idx]?.yTo ? 'border-red-500' : ''}
                            />
                            {chamberErrors[idx]?.yTo && (
                              <p className="text-red-500 text-xs mt-1">{chamberErrors[idx].yTo}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Approx Chamber Capacity */}
                  <div className="col-span-1 md:col-span-2">
                    <Label htmlFor={`chamber-approx-capacity-${idx}`}>
                      Approx Chamber Capacity (In weights)
                    </Label>
                    <Input
                      id={`chamber-approx-capacity-${idx}`}
                      type="number"
                      min={0}
                      value={chamber?.approxCapacity ?? ''}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        handleChamberChange(
                          idx,
                          'approxCapacity',
                          e.target.value === '' ? null : Number(e.target.value)
                        )
                      }
                      placeholder="Enter approx capacity in weights"
                    />
                    {chamberErrors[idx]?.approxCapacity && (
                      <p className="text-red-500 text-xs mt-1">
                        {chamberErrors[idx].approxCapacity}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button type="button" variant="outline" onClick={handleAddChamber}>
              Add Chamber
            </Button>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="flex items-center justify-center gap-2">
            {isLoading ? (
              <>
                <InlineLoader size="sm" />
                <span>Saving...</span>
              </>
            ) : (
              initialData?.id ? 'Update' : 'Create'
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
