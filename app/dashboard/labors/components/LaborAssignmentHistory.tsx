'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Package, Calendar, Receipt, IndianRupee, Box } from 'lucide-react';
import { getLaborAssignmentHistory } from '@/app/actions/laborAssignmentActions';

// Simple date formatter
const formatDate = (date: Date | string, formatType: 'date' | 'time' = 'date') => {
  const d = new Date(date);
  if (formatType === 'time') {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

interface LaborAssignmentHistoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  laborId: string;
  laborName: string;
}

interface Assignment {
  id: string;
  operationType: string;
  operationRef: string | null;
  totalBoxes: number;
  assignedBoxes: number;
  perBoxRate: number;
  calculatedWage: number;
  assignedDate: Date;
  assignedBy: string | null;
  includedInBill: boolean;
  inwardEntry?: {
    invoiceNumber: string;
    customerName: string;
    inwardDate: Date;
  } | null;
}

export function LaborAssignmentHistory({
  open,
  onOpenChange,
  laborId,
  laborName,
}: LaborAssignmentHistoryProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalAssignments: 0,
    totalBoxes: 0,
    totalWages: 0,
    billedAmount: 0,
    unbilledAmount: 0,
  });

  useEffect(() => {
    if (open) {
      loadAssignments();
    }
  }, [open, laborId]);

  const loadAssignments = async () => {
    setLoading(true);
    try {
      const result = await getLaborAssignmentHistory(laborId);
      if (result.success && result.assignments) {
        setAssignments(result.assignments);
        calculateStats(result.assignments);
      }
    } catch (error) {
      console.error('Error loading assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data: Assignment[]) => {
    const totalBoxes = data.reduce((sum, a) => sum + a.assignedBoxes, 0);
    const totalWages = data.reduce((sum, a) => sum + a.calculatedWage, 0);
    const billedAmount = data
      .filter((a) => a.includedInBill)
      .reduce((sum, a) => sum + a.calculatedWage, 0);
    const unbilledAmount = data
      .filter((a) => !a.includedInBill)
      .reduce((sum, a) => sum + a.calculatedWage, 0);

    setStats({
      totalAssignments: data.length,
      totalBoxes,
      totalWages,
      billedAmount,
      unbilledAmount,
    });
  };

  const getOperationTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      inward: 'Inward',
      outward: 'Outward',
      sample_inward: 'Sample Inward',
      sample_outward: 'Sample Outward',
      assign_location: 'Assign Location',
    };
    return labels[type] || type;
  };

  const getOperationTypeBadgeColor = (type: string) => {
    const colors: Record<string, string> = {
      inward: 'bg-green-100 text-green-800',
      outward: 'bg-blue-100 text-blue-800',
      sample_inward: 'bg-purple-100 text-purple-800',
      sample_outward: 'bg-orange-100 text-orange-800',
      assign_location: 'bg-yellow-100 text-yellow-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Assignment History - {laborName}
          </DialogTitle>
          <DialogDescription>
            View all operations and entries assigned to this labor
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <Card className="border-2">
                <CardContent className="p-3">
                  <div className="text-xs text-muted-foreground mb-1">Total Assignments</div>
                  <div className="text-xl font-bold">{stats.totalAssignments}</div>
                </CardContent>
              </Card>
              <Card className="border-2">
                <CardContent className="p-3">
                  <div className="text-xs text-muted-foreground mb-1">Total Boxes</div>
                  <div className="text-xl font-bold text-blue-600">{stats.totalBoxes}</div>
                </CardContent>
              </Card>
              <Card className="border-2">
                <CardContent className="p-3">
                  <div className="text-xs text-muted-foreground mb-1">Total Wages</div>
                  <div className="text-xl font-bold text-green-600">₹{stats.totalWages.toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card className="border-2">
                <CardContent className="p-3">
                  <div className="text-xs text-muted-foreground mb-1">Billed</div>
                  <div className="text-xl font-bold text-purple-600">₹{stats.billedAmount.toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card className="border-2">
                <CardContent className="p-3">
                  <div className="text-xs text-muted-foreground mb-1">Unbilled</div>
                  <div className="text-xl font-bold text-orange-600">₹{stats.unbilledAmount.toFixed(2)}</div>
                </CardContent>
              </Card>
            </div>

            {/* Assignments List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {assignments.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No assignments found for this labor</p>
                </div>
              ) : (
                <>
                  {/* Desktop View */}
                  <div className="hidden md:block space-y-2">
                    {assignments.map((assignment) => (
                      <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex-1 grid grid-cols-6 gap-4 items-center">
                              <div className="col-span-2">
                                <Badge className={getOperationTypeBadgeColor(assignment.operationType)}>
                                  {getOperationTypeLabel(assignment.operationType)}
                                </Badge>
                                <div className="mt-1 flex items-center gap-1 text-sm font-medium">
                                  <Receipt className="h-3 w-3" />
                                  {assignment.operationRef || 'N/A'}
                                </div>
                                {assignment.inwardEntry && (
                                  <div className="text-xs text-muted-foreground mt-0.5">
                                    {assignment.inwardEntry.customerName}
                                  </div>
                                )}
                              </div>

                              <div className="text-center">
                                <div className="text-xs text-muted-foreground">Boxes Assigned</div>
                                <div className="text-lg font-bold text-blue-600">{assignment.assignedBoxes}</div>
                                <div className="text-xs text-muted-foreground">of {assignment.totalBoxes}</div>
                              </div>

                              <div className="text-center">
                                <div className="text-xs text-muted-foreground">Rate</div>
                                <div className="text-lg font-bold">₹{assignment.perBoxRate}</div>
                                <div className="text-xs text-muted-foreground">per box</div>
                              </div>

                              <div className="text-center">
                                <div className="text-xs text-muted-foreground">Wage</div>
                                <div className="text-lg font-bold text-green-600">₹{assignment.calculatedWage.toFixed(2)}</div>
                                <Badge variant={assignment.includedInBill ? 'default' : 'outline'} className="text-xs mt-1">
                                  {assignment.includedInBill ? 'Billed' : 'Unbilled'}
                                </Badge>
                              </div>

                              <div className="text-right">
                                <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                                  <Calendar className="h-3 w-3" />
                                  {formatDate(assignment.assignedDate, 'date')}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {formatDate(assignment.assignedDate, 'time')}
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Mobile View */}
                  <div className="md:hidden space-y-3">
                    {assignments.map((assignment) => (
                      <Card key={assignment.id}>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <Badge className={getOperationTypeBadgeColor(assignment.operationType)}>
                                {getOperationTypeLabel(assignment.operationType)}
                              </Badge>
                              <div className="mt-2 flex items-center gap-1 text-sm font-medium">
                                <Receipt className="h-3 w-3" />
                                {assignment.operationRef || 'N/A'}
                              </div>
                              {assignment.inwardEntry && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {assignment.inwardEntry.customerName}
                                </div>
                              )}
                            </div>
                            <Badge variant={assignment.includedInBill ? 'default' : 'outline'}>
                              {assignment.includedInBill ? 'Billed' : 'Unbilled'}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <div className="text-xs text-muted-foreground">Boxes</div>
                              <div className="font-semibold text-blue-600">
                                {assignment.assignedBoxes} / {assignment.totalBoxes}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Rate</div>
                              <div className="font-semibold">₹{assignment.perBoxRate}/box</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Wage</div>
                              <div className="font-semibold text-green-600">₹{assignment.calculatedWage.toFixed(2)}</div>
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Date</div>
                              <div className="font-semibold text-xs">
                                {formatDate(assignment.assignedDate, 'date')}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )}

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

