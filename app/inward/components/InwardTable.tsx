import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from '@/components/ui/pagination';
import { Edit, Trash2, Search } from 'lucide-react';

interface InwardItem {
  type: string;
  marking: string;
  quantity: number;
  weight: number;
  totalWeight: number;
  note: string;
}

interface InwardTableProps {
  items: InwardItem[];
  search: string;
  onSearchChange: (val: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onEdit: (idx: number) => void;
  onDelete: (idx: number) => void;
  translations: any;
}

export const InwardTable: React.FC<InwardTableProps> = ({
  items,
  search,
  onSearchChange,
  currentPage,
  totalPages,
  onPageChange,
  onEdit,
  onDelete,
  translations,
}) => {
  return (
    <div className="w-full space-y-4">
      {/* Search and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg border border-slate-200">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 h-10 w-full sm:w-40 bg-white border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-lg shadow-sm transition-all duration-200"
            placeholder={translations?.searchItems || 'Search items...'}
            autoComplete="off"
          />
        </div>

        {/* Pagination */}
        <Pagination className="justify-end">
          <PaginationContent className="gap-1">
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage > 1) onPageChange(currentPage - 1);
                }}
                className={`h-9 px-3 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
              >
                {translations?.previous || 'Previous'}
              </PaginationPrevious>
            </PaginationItem>
            <PaginationItem>
              <div className="px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-md border">
                {translations?.page || 'Page'} {currentPage} {translations?.of || 'of'}{' '}
                {totalPages || 1}
              </div>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (currentPage < totalPages) onPageChange(currentPage + 1);
                }}
                className={`h-9 px-3 ${currentPage >= totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
              >
                {translations?.next || 'Next'}
              </PaginationNext>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gradient-to-r from-slate-100 to-slate-50 border-b-2 border-slate-200">
              {[
                translations?.type || 'Type',
                translations?.marking || 'Marking',
                translations?.qty || 'Quantity',
                translations?.wtPerQty || 'Weight/Qty',
                translations?.totalWt || 'Total Weight',
                translations?.note || 'Note',
                translations?.actions || 'Actions',
              ].map((header) => (
                <TableHead key={header} className="font-semibold text-slate-700 py-4 px-6 text-sm">
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                      <Search className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-medium">
                      {translations?.noItemsFound || 'No items found'}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item, idx) => (
                <TableRow
                  key={idx}
                  className="hover:bg-slate-50 transition-colors duration-150 border-b border-slate-100"
                >
                  <TableCell className="py-4 px-6 font-medium text-slate-900">
                    {item.type}
                  </TableCell>
                  <TableCell className="py-4 px-6 text-slate-700">{item.marking}</TableCell>
                  <TableCell className="py-4 px-6 text-slate-700 font-medium">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="py-4 px-6 text-slate-700">{item.weight} kg/Q</TableCell>
                  <TableCell className="py-4 px-6 text-slate-700 font-medium">
                    {item.totalWeight} kg
                  </TableCell>
                  <TableCell className="py-4 px-6 text-slate-600 max-w-xs truncate">
                    {item.note}
                  </TableCell>
                  <TableCell className="py-4 px-6">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                        onClick={() => onEdit(idx)}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        {translations?.edit || 'Edit'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200"
                        onClick={() => onDelete(idx)}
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
        {items.length === 0 ? (
          <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
            <div className="flex flex-col items-center gap-3 text-slate-500">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                <Search className="h-8 w-8" />
              </div>
              <p className="text-base font-medium">
                {translations?.noItemsFound || 'No items found'}
              </p>
            </div>
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              {/* Header with Type and Actions */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900 text-lg">{item.type}</h3>
                  <p className="text-slate-600 text-sm mt-1">{item.marking}</p>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200"
                    onClick={() => onEdit(idx)}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200"
                    onClick={() => onDelete(idx)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-md p-3">
                  <p className="text-slate-500 font-medium mb-1">
                    {translations?.qty || 'Quantity'}
                  </p>
                  <p className="text-slate-900 font-semibold text-lg">{item.quantity}</p>
                </div>
                <div className="bg-slate-50 rounded-md p-3">
                  <p className="text-slate-500 font-medium mb-1">
                    {translations?.wtPerQty || 'Weight/Qty'}
                  </p>
                  <p className="text-slate-900 font-semibold">{item.weight} kg/Q</p>
                </div>
                <div className="bg-blue-50 rounded-md p-3 col-span-2">
                  <p className="text-blue-600 font-medium mb-1">
                    {translations?.totalWt || 'Total Weight'}
                  </p>
                  <p className="text-blue-900 font-bold text-lg">{item.totalWeight} kg</p>
                </div>
              </div>

              {/* Note */}
              {item.note && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="text-slate-500 font-medium text-xs mb-1">
                    {translations?.note || 'Note'}
                  </p>
                  <p className="text-slate-700 text-sm leading-relaxed">{item.note}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Mobile Pagination (if items exist) */}
      {items.length > 0 && (
        <div className="lg:hidden flex justify-center">
          <Pagination>
            <PaginationContent className="gap-1">
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) onPageChange(currentPage - 1);
                  }}
                  className={`h-10 px-4 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
                >
                  {translations?.previous || 'Previous'}
                </PaginationPrevious>
              </PaginationItem>
              <PaginationItem>
                <div className="px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-md border">
                  {currentPage} / {totalPages || 1}
                </div>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) onPageChange(currentPage + 1);
                  }}
                  className={`h-10 px-4 ${currentPage >= totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
                >
                  {translations?.next || 'Next'}
                </PaginationNext>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
};
