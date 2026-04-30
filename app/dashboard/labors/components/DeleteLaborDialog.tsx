'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface DeleteLaborDialogProps {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
  laborName: string;
}

const DeleteLaborDialog: React.FC<DeleteLaborDialogProps> = ({
  open,
  onClose,
  onDelete,
  laborName,
}) => {
  const [input, setInput] = useState('');
  const isMatch = input === laborName;
  const { translations } = useLanguage();

  const handleDelete = () => {
    if (isMatch) {
      onDelete();
      setInput('');
    }
  };

  const handleClose = () => {
    setInput('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <DialogTitle>{translations?.deleteLaborTitle || 'Delete Labor'}</DialogTitle>
          </div>
          <DialogDescription>
            {translations?.deleteLaborDescription ||
              'This action cannot be undone. This will permanently delete the labor record.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive font-medium">
              {translations?.deleteLaborConfirmation || 'To confirm deletion, type'}{' '}
              <span className="font-bold">{laborName}</span>{' '}
              {translations?.deleteLaborConfirmation ? '' : 'below:'}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-name">{translations?.laborName || 'Labor Name'}</Label>
            <Input
              id="confirm-name"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={translations?.laborNamePlaceholder || 'Type the labor name to confirm'}
              className={isMatch ? 'border-green-500' : ''}
            />
            {input && !isMatch && (
              <p className="text-sm text-destructive">
                {translations?.errorFetchingLabors
                  ? "Names don't match. Please type exactly:"
                  : "Names don't match. Please type exactly:"}{' '}
                {laborName}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose}>
            {translations?.cancel || 'Cancel'}
          </Button>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={!isMatch}>
            {translations?.confirmDelete || 'Delete Labor'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteLaborDialog;
