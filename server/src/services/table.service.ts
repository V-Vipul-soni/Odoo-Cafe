import { tableRepository } from '../repositories/table.repository';
import { prisma } from '../utils/prisma';
import { Prisma } from '@prisma/client';

const ACTIVE_ORDER_STATUSES = ['DRAFT', 'SENT_TO_KITCHEN', 'PREPARING', 'READY'];

export const tableService = {
  // Floor Logic
  listFloorsWithTables: async () => {
    return tableRepository.findAllFloors();
  },

  createFloor: async (name: string) => {
    const existing = await tableRepository.findFloorByName(name);
    if (existing) throw new Error('Floor name already exists');
    return tableRepository.createFloor(name);
  },

  deleteFloor: async (id: string) => {
    const floor = await tableRepository.findFloorById(id);
    if (!floor) throw new Error('Floor not found');

    const tableIds = floor.tables.map(t => t.id);
    if (tableIds.length > 0) {
      // Find tables that have active orders
      const activeOrders = await prisma.order.findMany({
        where: {
          tableId: { in: tableIds },
          status: { in: ACTIVE_ORDER_STATUSES as any[] } // Type coercion to bypass strict enum type check issues in generation
        },
        include: { table: true }
      });

      if (activeOrders.length > 0) {
        const occupiedNumbers = Array.from(new Set(activeOrders.map(o => o.table.number)));
        throw new Error(`Cannot delete floor: Tables ${occupiedNumbers.join(', ')} currently have active orders.`);
      }
    }

    return tableRepository.deleteFloor(id);
  },

  // Table Logic
  createTable: async (data: Prisma.TableUncheckedCreateInput) => {
    const floor = await tableRepository.findFloorById(data.floorId);
    if (!floor) throw new Error('Floor not found');

    const existing = await tableRepository.findTableByFloorAndNumber(data.floorId, data.number);
    if (existing) throw new Error('Table number already exists on this floor');

    return tableRepository.createTable(data);
  },

  updateTable: async (id: string, data: Prisma.TableUncheckedUpdateInput) => {
    const table = await tableRepository.findTableById(id);
    if (!table) throw new Error('Table not found');

    if (data.number && data.number !== table.number) {
      const existing = await tableRepository.findTableByFloorAndNumber(table.floorId, data.number as number);
      if (existing) throw new Error('Table number already exists on this floor');
    }

    return tableRepository.updateTable(id, data);
  },

  deleteTable: async (id: string) => {
    const activeOrders = await prisma.order.count({
      where: {
        tableId: id,
        status: { in: ACTIVE_ORDER_STATUSES as any[] }
      }
    });

    if (activeOrders > 0) {
      throw new Error('Cannot delete table: It currently has an active order.');
    }

    return tableRepository.deleteTable(id);
  },

  // POS Status Polling Logic
  getTableStatuses: async () => {
    return tableRepository.findTableStatus();
  }
};
