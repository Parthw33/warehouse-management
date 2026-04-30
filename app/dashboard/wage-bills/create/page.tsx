'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CalendarIcon, ArrowLeft, Receipt, Loader2, Users } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { getActiveLabors, getLaborWorkSummary } from '@/app/actions/laborAssignmentActions';
import { createWageBillRequest } from '@/app/actions/wageBillActions';

interface Labor {
  id: string;
  name: string;
  mobileNo: string;
  perBoxRate: number;
}

interface LaborSummary {
  laborId: string;
  laborName: string;
  totalBoxes: number;
  assignmentCount: number;
  perBoxRate: number;
  calculatedWage: number;
}

export default function CreateWageBillPage() {
  const router = useRouter();
  const [labors, setLabors] = useState<Labor[]>([]);
  const [selectedLaborIds, setSelectedLaborIds] = useState<string[]>([]);
  const [periodFrom, setPeriodFrom] = useState<Date>();
  const [periodTo, setPeriodTo] = useState<Date>();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [laborSummaries, setLaborSummaries] = useState<LaborSummary[]>([]);

  useEffect(() => {
    loadLabors();
  }, []);

  const loadLabors = async () => {
    setLoading(true);
    try {
      const result = await getActiveLabors();
      if (result.success && result.labors) {
        setLabors(result.labors);
      } else {
        toast.error('Failed to load labors');
      }
    } catch (error) {
      toast.error('Failed to load labors');
    } finally {
      setLoading(false);
    }
  };

  const handleLaborToggle = (laborId: string) => {
    setSelectedLaborIds((prev) =>
      prev.includes(laborId) ? prev.filter((id) => id !== laborId) : [...prev, laborId]
    );
  };

  const handlePreview = async () => {
    if (!periodFrom || !periodTo) {
      toast.error('Please select period dates');
      return;
    }

    if (selectedLaborIds.length === 0) {
      toast.error('Please select at least one labor');
      return;
    }

    setLoadingSummary(true);
    try {
      const summaries = await Promise.all(
        selectedLaborIds.map(async (laborId) => {
          const labor = labors.find((l) => l.id === laborId);
          if (!labor) return null;

          const result = await getLaborWorkSummary(laborId, periodFrom, periodTo);
          if (result.success && result.summary) {
            // Calculate wage: totalBoxes × perBoxRate
            const calculatedWage = result.summary.totalBoxes * labor.perBoxRate;
            
            return {
              laborId,
              laborName: labor.name,
              totalBoxes: result.summary.totalBoxes,
              assignmentCount: result.summary.assignmentCount,
              perBoxRate: labor.perBoxRate,
              calculatedWage: calculatedWage, // Use calculated wage
            };
          }
          return null;
        })
      );

      const validSummaries = summaries.filter((s): s is LaborSummary => s !== null && s.totalBoxes > 0);
      
      if (validSummaries.length === 0) {
        toast.error('No unbilled work found for selected labors in this period');
        setLaborSummaries([]);
      } else {
        setLaborSummaries(validSummaries);
        toast.success(`Found work records for ${validSummaries.length} labor(s)`);
      }
    } catch (error) {
      toast.error('Failed to load work summary');
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleSubmit = async () => {
    if (!periodFrom || !periodTo) {
      toast.error('Please select period dates');
      return;
    }

    if (laborSummaries.length === 0) {
      toast.error('Please preview the wage bill first');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createWageBillRequest({
        periodFrom,
        periodTo,
        laborIds: laborSummaries.map((s) => s.laborId),
        notes: notes.trim() || undefined,
      });

      if (result.success) {
        toast.success(result.message || 'Wage bill request created successfully');
        router.push('/dashboard/wage-bills');
      } else {
        toast.error(result.error || 'Failed to create wage bill request');
      }
    } catch (error) {
      toast.error('Failed to create wage bill request');
    } finally {
      setSubmitting(false);
    }
  };

  const totalLabors = laborSummaries.length;
  const totalBoxes = laborSummaries.reduce((sum, s) => sum + s.totalBoxes, 0);
  const totalWages = laborSummaries.reduce((sum, s) => sum + s.calculatedWage, 0);

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold truncate">Create Wage Bill Request</h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">Submit wage bill for labor payments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left Column - Selection */}
        <div className="lg:col-span-1 space-y-6">
          {/* Period Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Select Period</CardTitle>
              <CardDescription>Choose the work period for this wage bill</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>From Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !periodFrom && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {periodFrom ? format(periodFrom, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={periodFrom}
                      onSelect={setPeriodFrom}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>To Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !periodTo && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {periodTo ? format(periodTo, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={periodTo}
                      onSelect={setPeriodTo}
                      initialFocus
                      disabled={(date) => periodFrom ? date < periodFrom : false}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </CardContent>
          </Card>

          {/* Labor Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Select Labors
              </CardTitle>
              <CardDescription>
                {selectedLaborIds.length} labor(s) selected
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {labors.map((labor) => (
                    <div
                      key={labor.id}
                      className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-accent"
                    >
                      <Checkbox
                        checked={selectedLaborIds.includes(labor.id)}
                        onCheckedChange={() => handleLaborToggle(labor.id)}
                        className="mt-1 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{labor.name}</p>
                        <p className="text-sm text-muted-foreground truncate">{labor.mobileNo}</p>
                        <p className="text-xs text-muted-foreground">
                          Rate: ₹{labor.perBoxRate}/box
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Notes (Optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Add any notes or comments..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </CardContent>
          </Card>

          <Button
            onClick={handlePreview}
            disabled={!periodFrom || !periodTo || selectedLaborIds.length === 0 || loadingSummary}
            className="w-full"
            size="lg"
          >
            {loadingSummary ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <span className="hidden sm:inline">Loading...</span>
                <span className="sm:hidden">Loading</span>
              </>
            ) : (
              <>
                <Receipt className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Preview Wage Bill</span>
                <span className="sm:hidden">Preview</span>
              </>
            )}
          </Button>
        </div>

        {/* Right Column - Preview */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Wage Bill Preview
              </CardTitle>
              <CardDescription>
                {periodFrom && periodTo
                  ? `Period: ${format(periodFrom, 'dd MMM yyyy')} - ${format(periodTo, 'dd MMM yyyy')}`
                  : 'Select period and labors to preview'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {laborSummaries.length > 0 ? (
                <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
                    <Card className="bg-blue-50">
                      <CardContent className="pt-3 sm:pt-4">
                        <p className="text-xs sm:text-sm text-muted-foreground">Total Labors</p>
                        <p className="text-xl sm:text-2xl font-bold text-blue-700">{totalLabors}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-green-50">
                      <CardContent className="pt-3 sm:pt-4">
                        <p className="text-xs sm:text-sm text-muted-foreground">Total Boxes</p>
                        <p className="text-xl sm:text-2xl font-bold text-green-700">{totalBoxes}</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-purple-50">
                      <CardContent className="pt-3 sm:pt-4">
                        <p className="text-xs sm:text-sm text-muted-foreground">Total Wages</p>
                        <p className="text-xl sm:text-2xl font-bold text-purple-700">
                          ₹{totalWages.toFixed(2)}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Labor Details - Desktop Table */}
                  <div className="hidden md:block border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Labor Name</TableHead>
                          <TableHead className="text-center">Total Boxes</TableHead>
                          <TableHead className="text-center">Operations</TableHead>
                          <TableHead className="text-right">Rate/Box</TableHead>
                          <TableHead className="text-right">Total Wage</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {laborSummaries.map((summary) => (
                          <TableRow key={summary.laborId}>
                            <TableCell className="font-medium">{summary.laborName}</TableCell>
                            <TableCell className="text-center">{summary.totalBoxes}</TableCell>
                            <TableCell className="text-center">{summary.assignmentCount}</TableCell>
                            <TableCell className="text-right">₹{summary.perBoxRate}</TableCell>
                            <TableCell className="text-right font-semibold text-green-700">
                              ₹{summary.calculatedWage.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/50">
                          <TableCell colSpan={4} className="text-right font-bold">
                            Grand Total:
                          </TableCell>
                          <TableCell className="text-right font-bold text-lg text-green-700">
                            ₹{totalWages.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>

                  {/* Labor Details - Mobile Cards */}
                  <div className="md:hidden space-y-4">
                    {laborSummaries.map((summary) => (
                      <Card key={summary.laborId} className="border-2">
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-bold text-lg">{summary.laborName}</p>
                                <p className="text-sm text-muted-foreground">{summary.assignmentCount} operations</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="bg-blue-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground">Total Boxes</p>
                                <p className="text-lg font-bold text-blue-700">{summary.totalBoxes}</p>
                              </div>
                              <div className="bg-green-50 p-3 rounded-lg">
                                <p className="text-xs text-muted-foreground">Rate/Box</p>
                                <p className="text-lg font-bold text-green-700">₹{summary.perBoxRate}</p>
                              </div>
                            </div>
                            <div className="bg-purple-50 p-3 rounded-lg">
                              <p className="text-xs text-muted-foreground">Total Wage</p>
                              <p className="text-xl font-bold text-purple-700">₹{summary.calculatedWage.toFixed(2)}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    
                    {/* Mobile Grand Total */}
                    <Card className="border-2 border-green-500 bg-green-50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-lg">Grand Total</p>
                          <p className="text-2xl font-bold text-green-700">₹{totalWages.toFixed(2)}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Submit Button */}
                  <div className="mt-6 flex justify-end">
                    <Button
                      onClick={handleSubmit}
                      disabled={submitting}
                      size="lg"
                      className="min-w-48"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Receipt className="mr-2 h-4 w-4" />
                          Submit Wage Bill Request
                        </>
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Receipt className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>Select period and labors, then click "Preview Wage Bill"</p>
                  <p className="text-sm mt-2">to see the work summary and calculated wages</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

