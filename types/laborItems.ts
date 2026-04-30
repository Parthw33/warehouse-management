export interface Labor {
  id: string;
  name: string;
  aadharCard: string;
  mobileNo: string;
  joinedAt: string;
  photograph?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LaborFormData {
  name: string;
  aadharCard: string;
  mobileNo: string;
  joinedAt: string;
  photograph?: File;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface LaborFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: LaborFormData) => void;
  initialValues?: {
    name?: string;
    aadharCard?: string;
    mobileNo?: string;
    joinedAt?: string;
    photograph?: string;
  };
  existingLabors: Labor[];
  editingLaborId?: string;
}
