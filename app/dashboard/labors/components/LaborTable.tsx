'use client';
import React, { useState, useEffect } from 'react';
import LaborForm from './LaborForm';
import DeleteLaborDialog from './DeleteLaborDialog';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Plus, Edit, Trash2, User, Loader2, Search, History } from 'lucide-react';
import { LaborAssignmentHistory } from './LaborAssignmentHistory';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from '@/components/ui/pagination';
import { Labor, PaginationInfo } from '@/types/laborItems';
import { useLanguage } from '@/contexts/LanguageContext';
import { getLabors, createLabor, updateLabor, deleteLabor } from '@/app/actions/laborActions';
import { updateLaborRate } from '@/app/actions/laborAssignmentActions';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';

const LaborTable = () => {
  const [labors, setLabors] = useState<Labor[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedLabor, setSelectedLabor] = useState<Labor | null>(null);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [rateDialogOpen, setRateDialogOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<{
    laborId: string;
    laborName: string;
    currentRate: number;
  } | null>(null);
  const [newRate, setNewRate] = useState<string>('');
  const [updatingRate, setUpdatingRate] = useState(false);
  const [assignmentHistoryOpen, setAssignmentHistoryOpen] = useState(false);
  const [selectedLaborForHistory, setSelectedLaborForHistory] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const { translations } = useLanguage();

  // Fetch labors from server action with pagination
  const fetchLabors = async (page = 1, limit = 10) => {
    try {
      setLoading(true);
      const result = await getLabors({ page, limit, search });
      setLabors(result.labors || []);
      setPagination(
        result.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        }
      );
    } catch (error) {
      console.error('Error fetching labors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pagination?.page && pagination?.limit) {
      fetchLabors(pagination.page, pagination.limit);
    }
  }, []);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (pagination?.page && pagination?.limit) {
        fetchLabors(1, pagination.limit);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchLabors(newPage, pagination.limit);
    }
  };

  const handlePageSizeChange = (newLimit: number) => {
    setPagination((prev) => ({ ...prev, limit: newLimit, page: 1 }));
    fetchLabors(1, newLimit);
  };

  const handleEditRate = (labor: Labor) => {
    setEditingRate({
      laborId: labor.id,
      laborName: labor.name,
      currentRate: (labor as any).perBoxRate || 0,
    });
    setNewRate(((labor as any).perBoxRate || 0).toString());
    setRateDialogOpen(true);
  };

  const handleUpdateRate = async () => {
    if (!editingRate) return;

    const rate = Number.parseFloat(newRate);
    if (Number.isNaN(rate) || rate < 0) {
      toast.error('Please enter a valid positive number');
      return;
    }

    setUpdatingRate(true);
    try {
      const result = await updateLaborRate(editingRate.laborId, rate);
      if (result.success) {
        toast.success(result.message || 'Rate updated successfully');
        setRateDialogOpen(false);
        setEditingRate(null);
        setNewRate('');
        fetchLabors(pagination.page, pagination.limit);
      } else {
        toast.error(result.error || 'Failed to update rate');
      }
    } catch (error) {
      toast.error('Failed to update rate');
    } finally {
      setUpdatingRate(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleAdd = async (data: any) => {
    try {
      const photographBase64 = data.photograph ? await fileToBase64(data.photograph) : undefined;
      await createLabor({
        name: data.name,
        aadharCard: data.aadharCard,
        mobileNo: data.mobileNo,
        joinedAt: data.joinedAt,
        photographBase64,
      });

      if (pagination?.page && pagination?.limit) {
        fetchLabors(pagination.page, pagination.limit);
      }
    } catch (error: any) {
      console.error('Error creating labor:', error);
    }
  };

  const handleEdit = async (data: any) => {
    if (!selectedLabor) return;

    try {
      const photographBase64 = data.photograph ? await fileToBase64(data.photograph) : undefined;
      const result = await updateLabor({
        id: selectedLabor.id,
        name: data.name,
        aadharCard: data.aadharCard,
        mobileNo: data.mobileNo,
        joinedAt: data.joinedAt,
        photographBase64,
      });
      setLabors(
        labors.map((l) => (l.id === selectedLabor.id ? (result.labor as unknown as Labor) : l))
      );
    } catch (error: any) {
      console.error('Error updating labor:', error);
    }
  };

  const handleDelete = async () => {
    if (!selectedLabor) return;

    try {
      await deleteLabor(selectedLabor.id);
      if (pagination?.page && pagination?.limit) {
        fetchLabors(pagination.page, pagination.limit);
      }
      setDeleteOpen(false);
    } catch (error: any) {
      console.error('Error deleting labor:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>{translations?.sidebarLaborInformation || 'Labor Information'}</CardTitle>
            <Button disabled>
              <Plus className="w-4 h-4 mr-2" />
              {translations?.addLabor || 'Add Labor'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="ml-2">{translations?.loading || 'Loading labors...'}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center gap-2">
          <CardTitle className="text-base sm:text-xl truncate">
            {translations?.sidebarLaborInformation || 'Labor Information'}
          </CardTitle>
          <Button onClick={() => setAddOpen(true)} className="flex-shrink-0" size="sm">
            <Plus className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">{translations?.addLabor || 'Add Labor'}</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full space-y-4">
          {/* Search and Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg border border-slate-200">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-10 w-full sm:w-40 bg-white border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg shadow-sm transition-all duration-200"
                placeholder={translations?.searchLabors || 'Search labors...'}
                autoComplete="off"
              />
            </div>

            {/* Desktop Pagination */}
            <div className="hidden lg:flex items-center space-x-2">
              <Select
                value={pagination.limit.toString()}
                onValueChange={(value) => handlePageSizeChange(parseInt(value))}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>

              <Pagination className="justify-end">
                <PaginationContent className="gap-1">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (pagination.page > 1) handlePageChange(pagination.page - 1);
                      }}
                      className={`h-9 px-3 ${pagination.page === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
                    >
                      {translations?.previous || 'Previous'}
                    </PaginationPrevious>
                  </PaginationItem>
                  <PaginationItem>
                    <div className="px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-md border">
                      {translations?.page || 'Page'} {pagination.page} {translations?.of || 'of'}{' '}
                      {pagination.totalPages || 1}
                    </div>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (pagination.page < pagination.totalPages)
                          handlePageChange(pagination.page + 1);
                      }}
                      className={`h-9 px-3 ${pagination.page >= pagination.totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
                    >
                      {translations?.next || 'Next'}
                    </PaginationNext>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-slate-100 to-slate-50 border-b-2 border-slate-200">
                  {[
                    translations?.photograph || 'Photo',
                    translations?.laborName || 'Name',
                    translations?.aadharCard || 'Aadhar Card',
                    translations?.mobileNumber || 'Mobile Number',
                    'Rate/Box',
                    translations?.dateOfJoining || 'Date of Joining',
                    translations?.createdAt || 'Created',
                    translations?.actions || 'Actions',
                  ].map((header) => (
                    <TableHead
                      key={header}
                      className="font-semibold text-slate-700 py-4 px-6 text-sm"
                    >
                      {header}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {labors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12">
                      <div className="flex flex-col items-center gap-2 text-slate-500">
                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                          <Search className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-medium">
                          {translations?.noLaborsFound || 'No laborers found'}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  labors.map((labor) => (
                    <TableRow
                      key={labor.id}
                      className="hover:bg-slate-50 transition-colors duration-150 border-b border-slate-100"
                    >
                      <TableCell className="py-4 px-6">
                        <Avatar className="w-10 h-10">
                          {labor.photograph ? (
                            <AvatarImage src={labor.photograph} alt={labor.name} />
                          ) : (
                            <AvatarFallback>
                              <User className="w-4 h-4" />
                            </AvatarFallback>
                          )}
                        </Avatar>
                      </TableCell>
                      <TableCell className="py-4 px-6 font-medium text-slate-900">
                        {labor.name}
                      </TableCell>
                      <TableCell className="py-4 px-6">
                        <Badge variant="secondary">{labor.aadharCard}</Badge>
                      </TableCell>
                      <TableCell className="py-4 px-6 text-slate-700">{labor.mobileNo}</TableCell>
                      <TableCell className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-green-700">
                            ₹{(labor as any).perBoxRate || 0}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditRate(labor)}
                            className="h-7 px-2 text-xs"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 px-6 text-slate-700">
                        {formatDate(labor.joinedAt)}
                      </TableCell>
                      <TableCell className="py-4 px-6 text-slate-600">
                        {labor.createdAt && formatDate(labor.createdAt)}
                      </TableCell>
                      <TableCell className="py-4 px-6">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-all duration-200"
                            onClick={() => {
                              setSelectedLaborForHistory({ id: labor.id, name: labor.name });
                              setAssignmentHistoryOpen(true);
                            }}
                            title="View Assignment History"
                          >
                            <History className="h-3 w-3 mr-1" />
                            Assignments
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                            onClick={() => {
                              setSelectedLabor(labor);
                              setEditOpen(true);
                            }}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            {translations?.edit || 'Edit'}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200"
                            onClick={() => {
                              setSelectedLabor(labor);
                              setDeleteOpen(true);
                            }}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            {translations?.delete || 'Delete'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-3">
            {labors.length === 0 ? (
              <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
                <div className="flex flex-col items-center gap-3 text-slate-500">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                    <Search className="h-8 w-8" />
                  </div>
                  <p className="text-base font-medium">
                    {translations?.noLaborsFound || 'No laborers found'}
                  </p>
                </div>
              </div>
            ) : (
              labors.map((labor) => (
                <div
                  key={labor.id}
                  className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  {/* Header with Photo, Name and Actions */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center flex-1">
                      <Avatar className="w-12 h-12 mr-3">
                        {labor.photograph ? (
                          <AvatarImage src={labor.photograph} alt={labor.name} />
                        ) : (
                          <AvatarFallback>
                            <User className="w-5 h-5" />
                          </AvatarFallback>
                        )}
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-slate-900 text-lg">{labor.name}</h3>
                        <p className="text-slate-600 text-sm mt-1">{labor.aadharCard}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0 hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-all duration-200"
                        onClick={() => {
                          setSelectedLaborForHistory({ id: labor.id, name: labor.name });
                          setAssignmentHistoryOpen(true);
                        }}
                        title="View Assignments"
                      >
                        <History className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                        onClick={() => {
                          setSelectedLabor(labor);
                          setEditOpen(true);
                        }}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200"
                        onClick={() => {
                          setSelectedLabor(labor);
                          setDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-slate-50 rounded-md p-3">
                      <p className="text-slate-500 font-medium mb-1">
                        {translations?.mobileNumber || 'Mobile'}
                      </p>
                      <p className="text-slate-900 font-semibold">{labor.mobileNo}</p>
                    </div>
                    <div className="bg-green-50 rounded-md p-3 border border-green-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-600 font-medium mb-1">Rate/Box</p>
                          <p className="text-lg font-bold text-green-700">
                            ₹{(labor as any).perBoxRate || 0}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditRate(labor)}
                          className="h-7 w-7 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="bg-slate-50 rounded-md p-3">
                      <p className="text-slate-500 font-medium mb-1">
                        {translations?.dateOfJoining || 'Joined'}
                      </p>
                      <p className="text-slate-900 font-semibold">{formatDate(labor.joinedAt)}</p>
                    </div>
                    <div className="bg-blue-50 rounded-md p-3">
                      <p className="text-blue-600 font-medium mb-1">
                        {translations?.createdAt || 'Created'}
                      </p>
                      <p className="text-blue-900 font-semibold">
                        {labor.createdAt ? formatDate(labor.createdAt) : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Mobile Pagination (if items exist) */}
          {labors.length > 0 && (
            <div className="lg:hidden flex justify-center">
              <Pagination>
                <PaginationContent className="gap-1">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (pagination.page > 1) handlePageChange(pagination.page - 1);
                      }}
                      className={`h-10 px-4 ${pagination.page === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
                    >
                      {translations?.previous || 'Previous'}
                    </PaginationPrevious>
                  </PaginationItem>
                  <PaginationItem>
                    <div className="px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-md border">
                      {pagination.page} / {pagination.totalPages || 1}
                    </div>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (pagination.page < pagination.totalPages)
                          handlePageChange(pagination.page + 1);
                      }}
                      className={`h-10 px-4 ${pagination.page >= pagination.totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
                    >
                      {translations?.next || 'Next'}
                    </PaginationNext>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>

        {/* Add Labor Dialog */}
        <LaborForm
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onSubmit={handleAdd}
          existingLabors={labors}
        />

        {/* Edit Labor Dialog */}
        {selectedLabor && (
          <LaborForm
            open={editOpen}
            onClose={() => setEditOpen(false)}
            onSubmit={handleEdit}
            initialValues={selectedLabor}
            existingLabors={labors}
            editingLaborId={selectedLabor.id}
          />
        )}

        {/* Delete Labor Dialog */}
        {selectedLabor && (
          <DeleteLaborDialog
            open={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            onDelete={handleDelete}
            laborName={selectedLabor.name}
          />
        )}

        {/* Edit Rate Dialog */}
        <Dialog open={rateDialogOpen} onOpenChange={setRateDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Update Labor Rate</DialogTitle>
              <DialogDescription>
                Set the per-box rate for {editingRate?.laborName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="rate">Rate per Box (₹)</Label>
                <Input
                  id="rate"
                  type="number"
                  min="0"
                  step="0.01"
                  value={newRate}
                  onChange={(e) => setNewRate(e.target.value)}
                  placeholder="Enter rate per box"
                  disabled={updatingRate}
                />
                <p className="text-sm text-muted-foreground">
                  Current rate: ₹{editingRate?.currentRate || 0}/box
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setRateDialogOpen(false);
                  setEditingRate(null);
                  setNewRate('');
                }}
                disabled={updatingRate}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdateRate} disabled={updatingRate}>
                {updatingRate ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Rate'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Labor Assignment History Dialog */}
        {selectedLaborForHistory && (
          <LaborAssignmentHistory
            open={assignmentHistoryOpen}
            onOpenChange={setAssignmentHistoryOpen}
            laborId={selectedLaborForHistory.id}
            laborName={selectedLaborForHistory.name}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default LaborTable;
