'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { Users, Plus, Trash2, AlertCircle, Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getActiveLabors, assignLaborsToOperation, getLaborAssignments } from '@/app/actions/laborAssignmentActions';

interface Labor {
  id: string;
  name: string;
  mobileNo: string;
  perBoxRate: number;
}

interface LaborAssignment {
  laborId: string;
  assignedBoxes: number;
}

interface LaborAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  operationType: 'inward' | 'outward' | 'sample_inward' | 'sample_outward' | 'assign_location';
  operationId: string;
  operationRef: string; // Invoice/Receipt number
  totalBoxes: number;
  onSuccess?: () => void;
  required?: boolean; // If true, dialog cannot be closed until assignment is complete
}

export function LaborAssignmentDialog({
  open,
  onOpenChange,
  operationType,
  operationId,
  operationRef,
  totalBoxes,
  onSuccess,
  required = false,
}: LaborAssignmentDialogProps) {
  const [labors, setLabors] = useState<Labor[]>([]);
  const [assignments, setAssignments] = useState<LaborAssignment[]>([]);
  const [existingAssignments, setExistingAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openCombobox, setOpenCombobox] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      loadLabors();
      loadExistingAssignments();
      // Initialize with one empty assignment
      setAssignments([{ laborId: '', assignedBoxes: 0 }]);
    }
  }, [open, operationId]);

  const loadLabors = async () => {
    setLoading(true);
    try {
      const result = await getActiveLabors();
      console.log('Fetched labors:', result); // Debug log
      if (result.success && result.labors) {
        setLabors(result.labors);
        if (result.labors.length === 0) {
          toast.error('No active labors found. Please add labors first.');
        }
      } else {
        toast.error(result.error || 'Failed to load labors');
      }
    } catch (error) {
      console.error('Error loading labors:', error);
      toast.error('Failed to load labors');
    } finally {
      setLoading(false);
    }
  };

  const loadExistingAssignments = async () => {
    const result = await getLaborAssignments(operationId);
    if (result.success && result.assignments) {
      setExistingAssignments(result.assignments);
    }
  };

  const addAssignment = () => {
    setAssignments([...assignments, { laborId: '', assignedBoxes: 0 }]);
  };

  const removeAssignment = (index: number) => {
    setAssignments(assignments.filter((_, i) => i !== index));
  };

  const updateAssignment = (index: number, field: keyof LaborAssignment, value: string | number) => {
    const updated = [...assignments];
    updated[index] = { ...updated[index], [field]: value };
    setAssignments(updated);
  };

  const distributeEqually = () => {
    if (assignments.length === 0) return;
    
    const boxesPerLabor = Math.floor(totalBoxes / assignments.length);
    const remainder = totalBoxes % assignments.length;
    
    const updated = assignments.map((assignment, index) => ({
      ...assignment,
      assignedBoxes: boxesPerLabor + (index < remainder ? 1 : 0),
    }));
    
    setAssignments(updated);
    toast.success('Boxes distributed equally');
  };

  const totalAssigned = assignments.reduce((sum, a) => sum + (a.assignedBoxes || 0), 0);
  const remaining = totalBoxes - totalAssigned;
  const isValid = remaining === 0 && assignments.every(a => a.laborId && a.assignedBoxes > 0);

  const calculateWage = (laborId: string, boxes: number) => {
    const labor = labors.find(l => l.id === laborId);
    if (!labor) return 0;
    return boxes * labor.perBoxRate;
  };

  const handleSubmit = async () => {
    if (!isValid) {
      toast.error('Please assign all boxes to labors');
      return;
    }

    setSubmitting(true);
    try {
      const result = await assignLaborsToOperation({
        operationType,
        operationId,
        operationRef,
        totalBoxes,
        laborAssignments: assignments.filter(a => a.laborId && a.assignedBoxes > 0),
      });

      if (result.success) {
        toast.success(result.message || 'Labors assigned successfully');
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(result.error || 'Failed to assign labors');
      }
    } catch (error) {
      toast.error('Failed to assign labors');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={required ? undefined : onOpenChange}>
      <DialogContent className="max-w-3xl w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto" onInteractOutside={(e) => required && e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Users className="h-4 w-4 sm:h-5 sm:w-5" />
            Assign Labors to Operation {required && <span className="text-red-500 text-xs sm:text-sm">(Required)</span>}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Assign labors and distribute {totalBoxes} boxes among them. Reference: {operationRef}
            {required && <span className="block mt-1 text-red-500 font-medium text-xs sm:text-sm">This step is required to complete the operation.</span>}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Existing Assignments (if any) */}
          {existingAssignments.length > 0 && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-3 sm:pt-4 p-3 sm:p-6">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Check className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 flex-shrink-0" />
                  <h4 className="font-semibold text-blue-900 text-xs sm:text-sm">Already Assigned Labors ({existingAssignments.length})</h4>
                </div>
                <div className="space-y-2">
                  {existingAssignments.map((existing: any) => (
                    <div key={existing.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm bg-white p-2 sm:p-3 rounded border">
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium truncate">{existing.labor?.name}</span>
                        <span className="text-xs text-muted-foreground">{existing.labor?.mobileNo}</span>
                      </div>
                      <div className="flex gap-3 sm:gap-4 text-left sm:text-right">
                        <div>
                          <span className="text-xs text-muted-foreground">Boxes: </span>
                          <span className="font-medium">{existing.assignedBoxes}</span>
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground">Wage: </span>
                          <span className="font-medium">₹{existing.calculatedWage.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-blue-700 mt-2">
                  Note: You can assign additional labors below. Already assigned labors will be skipped.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Summary Card */}
          <Card className={remaining === 0 ? 'border-green-500' : remaining < 0 ? 'border-red-500' : 'border-yellow-500'}>
            <CardContent className="pt-3 sm:pt-4 p-3 sm:p-6">
              <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Total Boxes</p>
                  <p className="text-lg sm:text-2xl font-bold">{totalBoxes}</p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Assigned</p>
                  <p className="text-lg sm:text-2xl font-bold text-blue-600">{totalAssigned}</p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Remaining</p>
                  <p className={`text-lg sm:text-2xl font-bold ${remaining === 0 ? 'text-green-600' : remaining < 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                    {remaining}
                  </p>
                </div>
              </div>
              {remaining !== 0 && (
                <div className="mt-2 sm:mt-3 flex items-center gap-2 text-xs sm:text-sm text-yellow-600">
                  <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span>All boxes must be assigned before saving</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Labor Assignments */}
          <div className="space-y-2 sm:space-y-3">
            {assignments.map((assignment, index) => {
              const selectedLabor = labors.find(l => l.id === assignment.laborId);

              return (
                <Card key={index} className="border-2">
                  <CardContent className="pt-3 sm:pt-4 p-3 sm:p-6">
                    <div className="grid grid-cols-1 gap-3 sm:gap-3">
                      {/* Labor Selection with Search */}
                      <div className="w-full">
                        <Label className="text-xs sm:text-sm">Labor</Label>
                        <Popover open={openCombobox === index} onOpenChange={(open) => setOpenCombobox(open ? index : null)}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={openCombobox === index}
                              className="w-full justify-between h-auto min-h-[40px] py-2"
                              disabled={loading || labors.length === 0}
                            >
                              {assignment.laborId ? (
                                <div className="flex flex-col items-start text-left min-w-0 flex-1">
                                  <span className="font-medium text-xs sm:text-sm truncate w-full">
                                    {labors.find((l) => l.id === assignment.laborId)?.name || "Select labor"}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {labors.find((l) => l.id === assignment.laborId)?.mobileNo}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-muted-foreground text-xs sm:text-sm">
                                  {loading ? "Loading..." : labors.length === 0 ? "No labors available" : "Select labor..."}
                                </span>
                              )}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[calc(100vw-2rem)] sm:w-[400px] p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search labor by name or mobile..." className="text-xs sm:text-sm" />
                              <CommandList>
                                <CommandEmpty className="text-xs sm:text-sm">No labor found.</CommandEmpty>
                                <CommandGroup>
                                  {labors
                                    .filter((labor) => 
                                      !assignments.some((a, i) => i !== index && a.laborId === labor.id) &&
                                      !existingAssignments.some((e: any) => e.laborId === labor.id)
                                    )
                                    .map((labor) => (
                                      <CommandItem
                                        key={labor.id}
                                        value={`${labor.name} ${labor.mobileNo}`}
                                        onSelect={() => {
                                          updateAssignment(index, 'laborId', labor.id);
                                          setOpenCombobox(null);
                                        }}
                                        className="text-xs sm:text-sm"
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-3 w-3 sm:h-4 sm:w-4 shrink-0",
                                            assignment.laborId === labor.id ? "opacity-100" : "opacity-0"
                                          )}
                                        />
                                        <div className="flex flex-col min-w-0 flex-1">
                                          <span className="font-medium truncate">{labor.name}</span>
                                          <span className="text-xs text-muted-foreground">
                                            {labor.mobileNo} • ₹{labor.perBoxRate}/box
                                          </span>
                                        </div>
                                      </CommandItem>
                                    ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Boxes Assigned and Remove Button */}
                      <div className="flex gap-2 items-end">
                        <div className="flex-1">
                          <Label className="text-xs sm:text-sm">Boxes Assigned</Label>
                          <Input
                            type="number"
                            min="0"
                            max={totalBoxes}
                            value={assignment.assignedBoxes || ''}
                            onChange={(e) => updateAssignment(index, 'assignedBoxes', Number.parseInt(e.target.value) || 0)}
                            placeholder="0"
                            className="text-sm"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeAssignment(index)}
                          disabled={assignments.length === 1}
                          className="flex-shrink-0"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={addAssignment}
              disabled={assignments.length >= labors.length}
              className="w-full sm:w-auto text-xs sm:text-sm"
            >
              <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Add Labor
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={distributeEqually}
              disabled={assignments.length === 0}
              className="w-full sm:w-auto text-xs sm:text-sm"
            >
              Distribute Equally
            </Button>
          </div>

        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {!required && (
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={submitting}
              className="w-full sm:w-auto text-xs sm:text-sm"
            >
              Cancel
            </Button>
          )}
          <Button 
            onClick={handleSubmit} 
            disabled={!isValid || submitting} 
            className="w-full sm:flex-1 text-xs sm:text-sm"
          >
            {submitting ? 'Assigning...' : 'Assign Labors'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

