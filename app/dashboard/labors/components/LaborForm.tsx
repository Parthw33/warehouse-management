'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormField,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Camera, X } from 'lucide-react';
import { LaborFormData, LaborFormProps } from '@/types/laborItems';
import { useLanguage } from '@/contexts/LanguageContext';
import { DatePicker } from '@/components/ui/date-picker';

const LaborForm: React.FC<LaborFormProps> = ({
  open,
  onClose,
  onSubmit,
  initialValues,
  existingLabors,
  editingLaborId,
}) => {
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    initialValues?.photograph || null
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { translations } = useLanguage();

  const form = useForm<LaborFormData>({
    defaultValues: {
      name: '',
      aadharCard: '',
      mobileNo: '',
      joinedAt: '',
    },
  });

  // Format date for HTML date input (YYYY-MM-DD)
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';
    const formattedDate = date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
    return formattedDate;
  };

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      if (initialValues) {
        // Editing mode - set initial values (excluding photograph as it's handled separately)
        const formattedDate = formatDateForInput(initialValues.joinedAt || '');
        form.reset({
          name: initialValues.name || '',
          aadharCard: initialValues.aadharCard || '',
          mobileNo: initialValues.mobileNo || '',
          joinedAt: formattedDate,
        });
        setPhotoPreview(initialValues.photograph || null);
      } else {
        // Add mode - reset everything
        form.reset({
          name: '',
          aadharCard: '',
          mobileNo: '',
          joinedAt: '',
        });
        setPhotoPreview(null);
        setPhotoFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  }, [open, initialValues, form]);

  // Format aadhar card input
  const formatAadharCard = (value: string) => {
    // Remove all non-digits
    const digits = value.replaceAll(/\D/g, '');

    // Format as XXXX-XXXX-XXXX
    if (digits.length <= 4) {
      return digits;
    } else if (digits.length <= 8) {
      return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    } else {
      return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}`;
    }
  };

  // Format mobile number input
  const formatMobileNumber = (value: string) => {
    // Remove all non-digits
    return value.replaceAll(/\D/g, '').slice(0, 10);
  };

  // Custom validation for unique aadhar card
  const validateAadharCard = (value: string) => {
    if (!value) return 'Aadhar Card is required';
    if (!/^\d{4}-\d{4}-\d{4}$/.test(value)) {
      return 'Please enter Aadhar in format: XXXX-XXXX-XXXX';
    }

    // Check for uniqueness (excluding current labor if editing)
    const isDuplicate = existingLabors.some(
      (labor) => labor.aadharCard === value && labor.id !== editingLaborId
    );

    if (isDuplicate) {
      return 'Aadhar Card number already exists';
    }

    return true;
  };

  // Custom validation for unique mobile number
  const validateMobileNo = (value: string) => {
    if (!value) return 'Mobile number is required';
    if (!/^[6-9]\d{9}$/.test(value)) {
      return 'Please enter a valid 10-digit mobile number starting with 6-9';
    }

    // Check for uniqueness (excluding current labor if editing)
    const isDuplicate = existingLabors.some(
      (labor) => labor.mobileNo === value && labor.id !== editingLaborId
    );

    if (isDuplicate) {
      return 'Mobile number already exists';
    }

    return true;
  };

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions to maintain aspect ratio
        const maxSize = 300;
        let { width, height } = img;

        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else if (width > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);

        // Start with high quality and reduce if needed
        let quality = 0.9;

        const tryCompress = () => {
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });

                // If still too large and quality can be reduced, try again
                if (compressedFile.size > 100 * 1024 && quality > 0.1) {
                  quality -= 0.1;
                  tryCompress();
                } else {
                  resolve(compressedFile);
                }
              } else {
                resolve(file); // Fallback to original
              }
            },
            'image/jpeg',
            quality
          );
        };

        tryCompress();
      };

      img.src = URL.createObjectURL(file);
    });
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return; // Silently ignore non-image files
    }

    try {
      // Always compress the image regardless of size
      const compressedFile = await compressImage(file);
      setPhotoFile(compressedFile);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Error compressing image:', error);
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    setPhotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = form.handleSubmit((data) => {
    const formData = {
      ...data,
      photograph: photoFile || undefined,
    };
    onSubmit(formData);
    onClose();
  });

  const handleClose = () => {
    // Reset form when closing
    form.reset();
    setPhotoPreview(null);
    setPhotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialValues
              ? translations?.editLabor || 'Edit Labor'
              : translations?.addLabor || 'Add Labor'}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              name="name"
              control={form.control}
              rules={{ required: translations?.requiredField || 'Name is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{translations?.laborName || 'Name'} *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder={translations?.laborNamePlaceholder || 'Enter labor name'}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="aadharCard"
              control={form.control}
              rules={{
                validate: validateAadharCard,
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{translations?.aadharCard || 'Aadhar Card'} *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="XXXX-XXXX-XXXX"
                      onChange={(e) => {
                        const formatted = formatAadharCard(e.target.value);
                        field.onChange(formatted);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="mobileNo"
              control={form.control}
              rules={{
                validate: validateMobileNo,
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{translations?.mobileNumber || 'Mobile Number'} *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="10-digit mobile number"
                      onChange={(e) => {
                        const formatted = formatMobileNumber(e.target.value);
                        field.onChange(formatted);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="joinedAt"
              control={form.control}
              rules={{ required: translations?.requiredField || 'Date of joining is required' }}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <DatePicker
                      value={field.value ? new Date(field.value) : undefined}
                      onValueChange={(date) => {
                        field.onChange(date ? date.toISOString().split('T')[0] : '');
                      }}
                      placeholder={translations?.dateOfJoining || 'Select date of joining'}
                      label={`${translations?.dateOfJoining || 'Date of Joining'} *`}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>{translations?.photograph || 'Photograph'} (Auto-compressed)</FormLabel>
              <div className="space-y-2">
                {photoPreview ? (
                  <div className="relative">
                    <img
                      src={photoPreview}
                      alt="Labor"
                      className="w-32 h-32 object-cover rounded-lg border"
                      onError={(e) => {
                        // If image fails to load, show fallback
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <div className="w-32 h-32 bg-gray-100 rounded-lg border flex items-center justify-center ">
                      <Camera className="w-8 h-8 text-gray-400" />
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 rounded-full w-6 h-6 p-0"
                      onClick={removePhoto}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <Card className="p-4 border-dashed border-2 border-gray-300">
                    <div className="text-center">
                      <Camera className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <Label
                        htmlFor="photo-upload"
                        className="cursor-pointer text-blue-600 hover:text-blue-700"
                      >
                        {translations?.uploadPhoto || 'Click to upload photo'}
                      </Label>
                    </div>
                  </Card>
                )}
                <Input
                  ref={fileInputRef}
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>
            </FormItem>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                {translations?.cancel || 'Cancel'}
              </Button>
              <Button type="submit">
                {initialValues
                  ? translations?.save || 'Update'
                  : translations?.addLabor || 'Add Labor'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default LaborForm;
