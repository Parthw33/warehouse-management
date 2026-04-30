"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type AllocationType = "allocation" | null | undefined;

export type TypeWiseAllocationPieItem = {
  name: string;
  value: number;
  color: string;
};

export type TypeWiseAllocationResponse = {
  success: true;
  data: TypeWiseAllocationPieItem[];
  totalAllocated: number;
  summary: {
    totalTypes: number;
    mostAllocatedType: { name: string; value: number };
  };
};

export type CapacityReportAssignedLocation = {
  itemId: string;
  row: string;
  column: string;
  assignedAt: Date | null;
};

export type CapacityReportChamber = {
  chamber: string;
  total: number;
  filled: number;
  available: number;
  percentFilled: number;
  assignedLocations: CapacityReportAssignedLocation[];
};

export type CapacityReportFloor = {
  floor: string;
  chambers: CapacityReportChamber[];
};

export type CapacityReportWarehouse = {
  warehouseId: string;
  warehouseName: string;
  floors: CapacityReportFloor[];
};

export type CapacityReportResponse = {
  totalCapacity: number;
  filledCapacity: number;
  availableCapacity: number;
  percentFilled: number;
  alert: "none" | "warning" | "full";
  estimatedCapacity: number;
  breakdown: CapacityReportWarehouse[];
  warehouses: Array<{
    id: string;
    name: string;
    location: string | null;
    capacity: number | null;
  }>;
};

/**
 * Server action to fetch the capacity report.
 * If options.type === "allocation", returns the type-wise allocation summary
 * used by the pie chart; otherwise returns the full capacity report.
 */
export async function fetchCapacityReport(options?: {
  type?: AllocationType;
}): Promise<CapacityReportResponse | TypeWiseAllocationResponse> {
  const session = await auth();
  if (!session) {
    throw new Error("Unauthorized");
  }

  const type = options?.type;

  if (type === "allocation") {
    return getTypeWiseAllocationData();
  }

  // Get all warehouses with their inward items and locations
  const warehouses = await prisma.warehouse.findMany({
    include: {
      inwardEntries: {
        include: {
          items: {
            include: {
              inwardLocation: true,
            },
          },
        },
      },
    },
  });

  let totalCapacity = 0;
  let filledCapacity = 0;

  // Count all assigned locations for summary
  warehouses.forEach((warehouse) => {
    if (!warehouse.chambers || !Array.isArray(warehouse.chambers)) {
      return;
    }

    const chambers = warehouse.chambers as any[];
    chambers.forEach((chamber) => {
      const floor = String(chamber.floor ?? 1);
      const chamberName: string = chamber.name ?? "Unknown";

      warehouse.inwardEntries.forEach((entry) => {
        entry.items.forEach((item) => {
          if (
            item.inwardLocation &&
            item.inwardLocation.floor === floor &&
            item.inwardLocation.chamber &&
            item.inwardLocation.chamber.trim().toLowerCase() ===
              chamberName.trim().toLowerCase()
          ) {
            filledCapacity += 1;
          }
        });
      });
    });
  });

  // Generate breakdown across all warehouses/floors/chambers
  type BreakdownRow = {
    warehouseId: string;
    warehouseName: string;
    floor: string;
    chamber: string;
    row: string;
    column: string;
    filled: number;
    total: number;
  };

  const breakdownRows: BreakdownRow[] = [];

  warehouses.forEach((warehouse) => {
    if (!warehouse.chambers || !Array.isArray(warehouse.chambers)) {
      return;
    }

    const chambers = warehouse.chambers as any[];
    chambers.forEach((chamber) => {
      const xFrom = Number(chamber.xDimension?.from) || 0;
      const xTo = Number(chamber.xDimension?.to) || 0;
      const yFrom: string = chamber.yDimension?.from || "A";
      const yTo: string = chamber.yDimension?.to || "A";
      const floor = String(chamber.floor ?? 1);
      const chamberName: string = chamber.name || "Unknown";

      const xCapacity = xTo - xFrom + 1;
      const yFromCode = yFrom.charCodeAt(0);
      const yToCode = yTo.charCodeAt(0);
      const yCapacity = yToCode - yFromCode + 1;
      const chamberCapacity = xCapacity * yCapacity;
      if (chamberCapacity <= 0) return;

      for (let x = xFrom; x <= xTo; x += 1) {
        for (let y = yFromCode; y <= yToCode; y += 1) {
          const row = String.fromCharCode(y);
          const column = String(x);
          totalCapacity += 1;

          breakdownRows.push({
            warehouseId: warehouse.id,
            warehouseName: warehouse.name,
            floor,
            chamber: chamberName,
            row,
            column,
            filled: 0,
            total: 1,
          });
        }
      }
    });
  });

  const availableCapacity = totalCapacity - filledCapacity;
  const percentFilled = totalCapacity > 0 ? Math.round((filledCapacity / totalCapacity) * 100) : 0;

  let alert: "none" | "warning" | "full" = "none";
  if (percentFilled >= 100) alert = "full";
  else if (percentFilled >= 90) alert = "warning";

  // Group breakdown by warehouse and floor, and include chamber-wise assigned locations
  const warehouseBreakdown: CapacityReportWarehouse[] = warehouses.map((warehouse) => {
    const warehouseData = breakdownRows.filter((item) => item.warehouseId === warehouse.id);
    const floors = Array.from(new Set(warehouseData.map((item) => item.floor)));

    return {
      warehouseId: warehouse.id,
      warehouseName: warehouse.name,
      floors: floors.map((floor) => {
        const floorData = warehouseData.filter((item) => item.floor === floor);
        const chambers = Array.from(new Set(floorData.map((item) => item.chamber)));

        return {
          floor,
          chambers: chambers.map((chamber) => {
            const chamberData = floorData.filter((item) => item.chamber === chamber);
            const totalChamberCapacity = chamberData.reduce((sum, item) => sum + item.total, 0);

            let filledChamberCapacity = 0;
            const assignedLocations: CapacityReportAssignedLocation[] = [];

            warehouse.inwardEntries.forEach((entry) => {
              entry.items.forEach((item) => {
                if (
                  item.inwardLocation &&
                  item.inwardLocation.floor === floor &&
                  item.inwardLocation.chamber &&
                  item.inwardLocation.chamber.trim().toLowerCase() === chamber.trim().toLowerCase()
                ) {
                  filledChamberCapacity += 1;
                  assignedLocations.push({
                    itemId: item.id,
                    row: item.inwardLocation.row,
                    column: item.inwardLocation.column,
                    assignedAt: null,
                  });
                }
              });
            });

            return {
              chamber,
              total: totalChamberCapacity,
              filled: filledChamberCapacity,
              available: totalChamberCapacity - filledChamberCapacity,
              percentFilled:
                totalChamberCapacity > 0
                  ? Math.round((filledChamberCapacity / totalChamberCapacity) * 100)
                  : 0,
              assignedLocations,
            } as CapacityReportChamber;
          }),
        } as CapacityReportFloor;
      }),
    } as CapacityReportWarehouse;
  });

  const estimatedCapacity = warehouses.reduce((sum, warehouse) => sum + (warehouse.capacity || 0), 0);

  return {
    totalCapacity,
    filledCapacity,
    availableCapacity,
    percentFilled,
    alert,
    estimatedCapacity,
    breakdown: warehouseBreakdown,
    warehouses: warehouses.map((w) => ({
      id: w.id,
      name: w.name,
      location: w.location,
      capacity: w.capacity,
    })),
  } as CapacityReportResponse;
}

async function getTypeWiseAllocationData(): Promise<TypeWiseAllocationResponse> {
  // Get all inward items with their types that have a location
  const inwardItems = await prisma.inwardItem.findMany({
    where: {
      inwardLocation: {
        isNot: null,
      },
    },
  });

  // Group by item type and count allocations
  const typeAllocation: Record<string, number> = {};
  const typeColors: Record<string, string> = {
    Electronics: "#3B82F6",
    Furniture: "#10B981",
    Tools: "#F59E0B",
    Other: "#EF4444",
    Computers: "#8B5CF6",
    Audio: "#06B6D4",
    Accessories: "#F97316",
  };

  inwardItems.forEach((item) => {
    const type = item.type || "Other";
    typeAllocation[type] = (typeAllocation[type] || 0) + 1;
  });

  const pieData: TypeWiseAllocationPieItem[] = Object.entries(typeAllocation).map(
    ([type, count]) => ({
      name: type,
      value: count,
      color: typeColors[type] || "#6B7280",
    })
  );

  const totalAllocated = Object.values(typeAllocation).reduce((sum, count) => sum + count, 0);

  return {
    success: true,
    data: pieData,
    totalAllocated,
    summary: {
      totalTypes: pieData.length,
      mostAllocatedType: pieData.reduce(
        (max, item) => (item.value > max.value ? item : max),
        pieData[0] || { name: "None", value: 0, color: "#6B7280" }
      ),
    },
  };
}

export async function getChamberDetails(warehouseId: string, floor: string) {
  try {
    
    // Get warehouse with chambers data
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseId },
      include: {
        inwardEntries: {
          include: {
            items: {
              include: {
                inwardLocation: true,
              },
            },
          },
        },
      }
    });

    if (!warehouse) {
      return { success: false, error: 'Warehouse not found' };
    }

    if (!warehouse.chambers || !Array.isArray(warehouse.chambers)) {
      return { success: false, error: 'No chambers data found for this warehouse' };
    }

    const chambers = warehouse.chambers as any[];
    const floorChambers = chambers.filter((chamber: any) => String(chamber.floor) === floor);

    if (floorChambers.length === 0) {
      return { success: false, error: 'No chambers found for this floor' };
    }

    // Calculate capacity and occupancy for each chamber
    const chamberDetails = floorChambers.map((chamber: any) => {
      // Calculate theoretical capacity based on dimensions
      const xFrom = Number(chamber.xDimension?.from) || 0;
      const xTo = Number(chamber.xDimension?.to) || 0;
      const yFrom = chamber.yDimension?.from || 'A';
      const yTo = chamber.yDimension?.to || 'A';
      
      // Calculate x capacity
      const xCapacity = xTo - xFrom + 1;
      
      // Calculate y capacity (alphabetic range)
      const yFromCode = yFrom.charCodeAt(0);
      const yToCode = yTo.charCodeAt(0);
      const yCapacity = yToCode - yFromCode + 1;
      
      // Calculate total capacity (x * y)
      const calculatedCapacity = xCapacity * yCapacity;

      // Count filled locations for this chamber
      let filledLocations = 0;
      warehouse.inwardEntries.forEach((entry) => {
        entry.items.forEach((item) => {
          if (
            item.inwardLocation &&
            item.inwardLocation.floor === floor &&
            item.inwardLocation.chamber &&
            item.inwardLocation.chamber.trim().toLowerCase() ===
              chamber.name.trim().toLowerCase()
          ) {
            filledLocations += 1;
          }
        });
      });

      const filledPercentage = calculatedCapacity > 0 ? (filledLocations / calculatedCapacity) * 100 : 0;

      return {
        name: chamber.name,
        xDimension: chamber.xDimension,
        yDimension: chamber.yDimension,
        calculatedCapacity,
        filledLocations,
        filledPercentage: Math.round(filledPercentage * 100) / 100,
        availableLocations: calculatedCapacity - filledLocations
      };
    });

    return {
      success: true,
      data: {
        warehouseId,
        warehouseName: warehouse.name,
        floor,
        chambers: chamberDetails
      }
    };
  } catch (error) {
    console.error('Error fetching chamber details:', error);
    return { success: false, error: 'Failed to fetch chamber details' };
  }
}


