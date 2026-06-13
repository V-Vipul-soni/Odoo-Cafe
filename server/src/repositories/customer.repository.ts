import { prisma } from '../utils/prisma';
import { Customer, Prisma } from '@prisma/client';

export const customerRepository = {
  search: async (query: string): Promise<Customer[]> => {
    if (!query || query.trim() === '') return [];
    
    // Strip non-numeric for phone search
    const phoneQuery = query.replace(/\D/g, '');

    const OR: Prisma.CustomerWhereInput[] = [
      { name: { contains: query, mode: 'insensitive' } }
    ];

    if (query.includes('@')) {
      OR.push({ email: { contains: query, mode: 'insensitive' } });
    } else {
      OR.push({ email: { contains: query, mode: 'insensitive' } }); // allow partial email
    }

    if (phoneQuery.length > 0) {
      OR.push({ phone: { contains: phoneQuery } });
    }

    return prisma.customer.findMany({
      where: { OR },
      take: 10,
      orderBy: { name: 'asc' }
    });
  },

  findById: async (id: string): Promise<Customer | null> => {
    return prisma.customer.findUnique({ where: { id } });
  },

  findByEmail: async (email: string): Promise<Customer | null> => {
    return prisma.customer.findFirst({ where: { email } }); // not guaranteed unique in schema, but we'll enforce at app level if provided
  },

  create: async (data: Prisma.CustomerCreateInput): Promise<Customer> => {
    return prisma.customer.create({ data });
  },

  update: async (id: string, data: Prisma.CustomerUpdateInput): Promise<Customer> => {
    return prisma.customer.update({ where: { id }, data });
  }
};
