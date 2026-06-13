import { prisma } from '../utils/prisma';
import { Floor, Table, TableStatus, Prisma } from '@prisma/client';

export const tableRepository = {
  findAllFloors: async () => {
    return prisma.floor.findMany({
      include: {
        tables: {
          orderBy: { number: 'asc' }
        }
      },
      orderBy: { name: 'asc' }
    });
  },

  findFloorById: async (id: string) => {
    return prisma.floor.findUnique({ where: { id }, include: { tables: true } });
  },

  findFloorByName: async (name: string) => {
    return prisma.floor.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } }
    });
  },

  createFloor: async (name: string) => {
    return prisma.floor.create({ data: { name } });
  },

  deleteFloor: async (id: string) => {
    return prisma.floor.delete({ where: { id } });
  },

  findTableById: async (id: string) => {
    return prisma.table.findUnique({ where: { id }, include: { floor: true } });
  },

  findTableByFloorAndNumber: async (floorId: string, number: number) => {
    return prisma.table.findUnique({
      where: { floorId_number: { floorId, number } }
    });
  },

  createTable: async (data: Prisma.TableUncheckedCreateInput) => {
    return prisma.table.create({ data });
  },

  updateTable: async (id: string, data: Prisma.TableUncheckedUpdateInput) => {
    return prisma.table.update({ where: { id }, data });
  },

  deleteTable: async (id: string) => {
    return prisma.table.delete({ where: { id } });
  },

  findTableStatus: async () => {
    return prisma.table.findMany({
      select: {
        id: true,
        number: true,
        seats: true,
        status: true,
        floorId: true,
      },
      orderBy: { number: 'asc' }
    });
  }
};
