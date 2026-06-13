export type TableStatus = 'AVAILABLE' | 'OCCUPIED';

export interface Table {
  id: string;
  floorId: string;
  number: number;
  seats: number;
  status: TableStatus;
}

export interface Floor {
  id: string;
  name: string;
  tables: Table[];
}
