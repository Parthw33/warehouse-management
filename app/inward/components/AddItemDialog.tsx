import React, { useRef, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ItemForm {
  type: string;
  marking: string;
  quantity: string;
  weight: string;
  note: string;
}

interface AddItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemForm: ItemForm;
  setItemForm: (form: ItemForm) => void;
  itemFormError: string;
  editIndex: number | null;
  name: string;
  mobile: string;
  mobileError: string;
  onAddItem: () => void;
  onResetForm: () => void;
  handleItemFormKeyDown: (e: React.KeyboardEvent, field: string) => void;
  itemMarkingManuallyEdited: boolean;
  setItemMarkingManuallyEdited: (value: boolean) => void;
  translations: any;
  itemTypes: string[];
}

export const AddItemDialog: React.FC<AddItemDialogProps> = ({
  open,
  onOpenChange,
  itemForm,
  setItemForm,
  itemFormError,
  editIndex,
  name,
  mobile,
  mobileError,
  onAddItem,
  onResetForm,
  handleItemFormKeyDown,
  itemMarkingManuallyEdited,
  setItemMarkingManuallyEdited,
  translations,
  itemTypes,
}) => {
  const markingRef = useRef<HTMLInputElement>(null);
  const quantityRef = useRef<HTMLInputElement>(null);
  const weightRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open && !itemMarkingManuallyEdited && itemForm.marking === '') {
      const initials = name
        .split(' ')
        .filter(Boolean)
        .map((word) => word[0]?.toUpperCase() || '')
        .join('');
      setItemForm({ ...itemForm, marking: initials });
    }
  }, [name, open, itemMarkingManuallyEdited, itemForm.marking, setItemForm]);

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        onOpenChange(open);
        if (open && editIndex === null) {
          setItemForm({ type: itemTypes[0], marking: '', quantity: '', weight: '', note: '' });
          const initials = name
            .split(' ')
            .filter(Boolean)
            .map((word) => word[0]?.toUpperCase() || '')
            .join('');
          setItemForm({ ...itemForm, marking: initials });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="default"
          onClick={() => {
            onOpenChange(false); // Close if open
            setTimeout(() => {
              setItemForm({
                type: itemTypes[0],
                marking: '',
                quantity: '',
                weight: '',
                note: '',
              });
              const initials = name
                .split(' ')
                .filter(Boolean)
                .map((word) => word[0]?.toUpperCase() || '')
                .join('');
              setItemForm({ ...itemForm, marking: initials });
              onOpenChange(true); // Open in add mode
            }, 50);
          }}
          disabled={!name.trim() || !mobile.trim() || !!mobileError}
        >
          {translations?.addItem}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-gray-900">
            {editIndex !== null ? translations?.editItem : translations?.addItem}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {translations?.itemType}
            </label>
            <Select
              value={itemForm.type}
              onValueChange={(value) => setItemForm({ ...itemForm, type: value })}
            >
              <SelectTrigger className="h-10 text-sm">
                <SelectValue placeholder="Select item type" />
              </SelectTrigger>
              <SelectContent>
                {itemTypes.map((type) => (
                  <SelectItem key={type} value={type} className="text-sm">
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {translations?.marking}
            </label>
            <Input
              ref={markingRef}
              type="text"
              value={itemForm.marking}
              maxLength={100}
              onFocus={() => {
                if (!itemMarkingManuallyEdited) {
                  setItemForm({ ...itemForm, marking: '' });
                  setItemMarkingManuallyEdited(true);
                }
              }}
              onChange={(e) => {
                setItemForm({ ...itemForm, marking: e.target.value });
                if (e.target.value === '') {
                  setItemMarkingManuallyEdited(false);
                } else {
                  setItemMarkingManuallyEdited(true);
                }
              }}
              onKeyDown={(e) => handleItemFormKeyDown(e, 'marking')}
              className="h-10 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {translations?.quantity}
            </label>
            <Input
              ref={quantityRef}
              type="number"
              value={itemForm.quantity}
              onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
              onKeyDown={(e) => handleItemFormKeyDown(e, 'quantity')}
              className="h-10 text-sm"
              placeholder={translations?.enterQuantity}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {translations?.weightPerQuantity}
            </label>
            <Input
              ref={weightRef}
              type="number"
              step="0.01"
              value={itemForm.weight}
              onChange={(e) => setItemForm({ ...itemForm, weight: e.target.value })}
              onKeyDown={(e) => handleItemFormKeyDown(e, 'weight')}
              className="h-10 text-sm"
              placeholder={translations?.enterWeightPerQuantity}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {translations?.note}
            </label>
            <Textarea
              ref={noteRef}
              value={itemForm.note}
              maxLength={250}
              onChange={(e) => setItemForm({ ...itemForm, note: e.target.value })}
              onKeyDown={(e) => handleItemFormKeyDown(e, 'note')}
              className="text-sm"
              placeholder={translations?.enterNote}
            />
          </div>
          {itemFormError && <p className="text-red-500 text-xs mt-1">{itemFormError}</p>}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onResetForm}>
              {translations?.reset}
            </Button>
            <Button
              variant="default"
              onClick={onAddItem}
              disabled={!name.trim() || !mobile.trim() || !!mobileError}
            >
              {editIndex !== null ? translations?.update : translations?.add}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
