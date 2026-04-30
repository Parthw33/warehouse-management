export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface RangeValue {
  type: 'string' | 'number';
  from: string | number;
  to: string | number;
}

export interface Chamber {
  name: string;
  xDimension: RangeValue;
  yDimension: RangeValue;
  floor: number;
  approxCapacity?: number | null; // Approx Chamber Capacity (In weights)
}

export interface Warehouses {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  location: string | null;
  capacity: number | null;
  managerId: string | null;
  contactNumber: string | null;
  gstin: string | null;
  registrationNumber: string | null;
  description: string | null;
  isActive: boolean;
  chambers: any; // or JsonValue if you're using Prisma's JsonValue type
  manager: {
    id: string;
    name: string | null;
    email: string;
  } | null;

}

export interface Location {
  floor: string;
  chamber: string;
  row: string;
  column: string;
}

export interface Item {
  id: string;
  type: string;
  marking: string;
  quantity: number;
  weightPerUnit: number;
  totalWeight: number;
  note: string | null;
  inwardEntryId: string;
  createdAt: string;
  updatedAt: string;
  location?: Location | null;
  inwardLocation?: Location | null;
}

export interface InvoiceDetails {
  farmerName: string;
  mobileNo: string;
  date: string;
  customerName: string;
}

// Capacity details types
export type CapacityAlert = 'none' | 'warning' | 'full';

export interface CapacityAssignedLocation {
  itemId: string;
  row: number;
  column: number;
  assignedAt: string;
}

export interface CapacityChamber {
  chamber: string;
  total: number;
  filled: number;
  available: number;
  percentFilled: number;
  assignedLocations?: CapacityAssignedLocation[];
}

export interface CapacityFloor {
  floor: string;
  chambers: CapacityChamber[];
}

export interface CapacityWarehouseBreakdown {
  warehouseId: string;
  warehouseName: string;
  floors: CapacityFloor[];
}

export interface DynamicOptions {
  floors: string[];
  chambers: string[];
  rows: string[];
  columns: string[];
}

export interface CapacityData {
  totalCapacity: number;
  filledCapacity: number;
  availableCapacity: number;
  percentFilled: number;
  alert: CapacityAlert;
  estimatedCapacity: number;
  breakdown: CapacityWarehouseBreakdown[];
  warehouses: Array<{
    id: string;
    name: string;
    location: string;
    capacity: number | null;
  }>;
}
