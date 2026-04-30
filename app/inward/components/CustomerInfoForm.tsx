import React from 'react';
import { Input } from '@/components/ui/input';

interface CustomerInfoFormProps {
  mobile: string;
  name: string;
  date: string;
  mobileError: string;
  onMobileChange: (value: string, error: string) => void;
  onNameChange: (value: string) => void;
  onDateChange: (value: string) => void;
  translations: any;
  validateMobile: (val: string) => string;
}

export const CustomerInfoForm: React.FC<CustomerInfoFormProps> = ({
  mobile,
  name,
  date,
  mobileError,
  onMobileChange,
  onNameChange,
  onDateChange,
  translations,
  validateMobile,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {translations?.mobileNumber}
        </label>
        <Input
          type="text"
          value={mobile}
          onChange={(e) => {
            const value = e.target.value;
            onMobileChange(value, validateMobile(value));
          }}
          maxLength={10}
          className="h-10 text-sm"
          placeholder={translations?.mobilePlaceholder}
        />
        {mobileError && <p className="text-red-500 text-xs mt-1">{mobileError}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {translations?.name}
        </label>
        <Input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          maxLength={100}
          className="h-10 text-sm"
          placeholder={translations?.customerPlaceholder}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {translations?.inwardDate}
        </label>
        <Input
          type="date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="h-10 text-sm"
        />
      </div>
    </div>
  );
};