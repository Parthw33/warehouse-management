import { Chamber, DynamicOptions } from '@/types/warehouse';

export function generateDynamicOptions(chambers: Chamber[]): DynamicOptions {
  const floors = new Set<string>();
  const chambersList = new Set<string>();
  const rows = new Set<string>();
  const columns = new Set<string>();

  chambers.forEach((chamber) => {
    // Add floor
    floors.add(String(chamber.floor));

    // Add chamber name
    chambersList.add(chamber.name);

    // Generate row options from X dimension
    if (chamber.xDimension.type === 'number') {
      const from = Number(chamber.xDimension.from);
      const to = Number(chamber.xDimension.to);
      for (let i = from; i <= to; i++) {
        rows.add(String(i));
      }
    } else {
      // For string type, add the range values
      rows.add(String(chamber.xDimension.from));
      rows.add(String(chamber.xDimension.to));
    }

    // Generate column options from Y dimension
    if (chamber.yDimension.type === 'number') {
      const from = Number(chamber.yDimension.from);
      const to = Number(chamber.yDimension.to);
      for (let i = from; i <= to; i++) {
        columns.add(String(i));
      }
    } else {
      // For string type, add the range values
      columns.add(String(chamber.yDimension.from));
      columns.add(String(chamber.yDimension.to));
    }
  });

  return {
    floors: Array.from(floors).sort(),
    chambers: Array.from(chambersList).sort(),
    rows: Array.from(rows).sort(),
    columns: Array.from(columns).sort(),
  };
}

export function getChambersForFloor(chambers: Chamber[], floor: string): Chamber[] {
  return chambers.filter(chamber => String(chamber.floor) === floor);
}

export function getRowsForChamber(chambers: Chamber[], chamberName: string): string[] {
  const chamber = chambers.find(c => c.name === chamberName);
  if (!chamber) return [];

  const rows = new Set<string>();
  
  if (chamber.xDimension.type === 'number') {
    const from = Number(chamber.xDimension.from);
    const to = Number(chamber.xDimension.to);
    for (let i = from; i <= to; i++) {
      rows.add(String(i));
    }
  } else {
    rows.add(String(chamber.xDimension.from));
    rows.add(String(chamber.xDimension.to));
  }

  return Array.from(rows).sort();
}

export function getColumnsForChamber(chambers: Chamber[], chamberName: string): string[] {
  const chamber = chambers.find(c => c.name === chamberName);
  if (!chamber) return [];

  const columns = new Set<string>();
  
  if (chamber.yDimension.type === 'number') {
    const from = Number(chamber.yDimension.from);
    const to = Number(chamber.yDimension.to);
    for (let i = from; i <= to; i++) {
      columns.add(String(i));
    }
  } else {
    columns.add(String(chamber.yDimension.from));
    columns.add(String(chamber.yDimension.to));
  }

  return Array.from(columns).sort();
} 