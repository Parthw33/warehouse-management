'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

interface DatePickerProps {
  value?: Date;
  onValueChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
}

export function DatePicker({
  value,
  onValueChange,
  placeholder = 'Select date',
  disabled = false,
  label,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleDateSelect = (date: Date | undefined) => {
    onValueChange?.(date);
    if (date) {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    onValueChange?.(undefined);
  };

  const handleToday = () => {
    onValueChange?.(new Date());
    setIsOpen(false);
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
        </label>
      )}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Input
              value={value ? format(value, 'dd-MM-yyyy') : ''}
              placeholder={placeholder}
              readOnly
              disabled={disabled}
              className="pr-10 cursor-pointer"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <CalendarIcon className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" selected={value} onSelect={handleDateSelect} initialFocus />
          <div className="flex items-center justify-between p-3 border-t">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              Clear
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToday}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              Today
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
