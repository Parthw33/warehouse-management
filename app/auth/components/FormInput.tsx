'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LucideIcon } from 'lucide-react';

interface FormInputProps {
  id: string;
  name: string;
  type: string;
  label: string;
  placeholder: string;
  required?: boolean;
  icon?: LucideIcon;
  className?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function FormInput({
  id,
  name,
  type,
  label,
  placeholder,
  required = false,
  icon: Icon,
  className = '',
  value,
  onChange,
}: FormInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </Label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        )}
        <Input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          className={`${
            Icon ? 'pl-10' : ''
          } h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${className}`}
          required={required}
          value={value}
          onChange={onChange}
        />
      </div>
    </div>
  );
}
