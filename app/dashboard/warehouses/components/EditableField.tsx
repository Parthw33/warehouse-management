'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Edit, Save, X } from 'lucide-react';

export interface EditableFieldProps {
  value: string | number | null;
  onSave: (value: string | number) => void;
  type?: 'text' | 'number' | 'textarea' | 'select';
  options?: { value: string; label: string }[];
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  label: string;
  icon?: React.ReactNode;
  placeholder?: string;
}

export const EditableField = ({
  value,
  onSave,
  type = 'text',
  options = [],
  isEditing,
  onEdit,
  onCancel,
  label,
  icon,
  placeholder = 'Not specified',
}: EditableFieldProps) => {
  const [editValue, setEditValue] = useState<string | number>(value || '');

  const handleSave = () => {
    onSave(editValue);
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        {icon}
        <Label>{label}</Label>
      </div>

      <div className="flex items-center gap-2">
        {isEditing ? (
          <div className="flex-1 flex items-center gap-2">
            {type === 'textarea' ? (
              <Textarea
                value={editValue as string}
                onChange={(e) => setEditValue(e.target.value)}
                className="flex-1"
                placeholder={placeholder}
              />
            ) : type === 'select' ? (
              <Select value={editValue as string} onValueChange={(value) => setEditValue(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={type}
                value={editValue as string}
                onChange={(e) =>
                  setEditValue(type === 'number' ? parseFloat(e.target.value) : e.target.value)
                }
                className="flex-1"
                placeholder={placeholder}
              />
            )}
            <Button size="icon" variant="ghost" onClick={handleSave}>
              <Save className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-between">
            <div className="font-medium">
              {value !== null && value !== '' ? (
                type === 'select' ? (
                  options.find((o) => o.value === value)?.label || value
                ) : (
                  value
                )
              ) : (
                <span className="text-muted-foreground italic">{placeholder}</span>
              )}
            </div>
            <Button size="icon" variant="ghost" onClick={onEdit}>
              <Edit className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
