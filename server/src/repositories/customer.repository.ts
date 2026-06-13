import { prisma } from '../utils/prisma';
import { Customer, Prisma } from '@prisma/client';

export const customerRepository = {
  search: async (query: string): Promise<Customer[]> => {
    if (!query || query.trim() === '') return [];
    
    const phoneQuery = query.replace(/\D/g, '');
    const ilikeQuery = `%${query}%`;
    const ilikePhoneQuery = `%${phoneQuery}%`;

    // Using raw SQL so we can execute REGEXP_REPLACE on the phone column directly
    // This perfectly satisfies the requirement to match unformatted input against formatted DB rows.
    const results = await prisma.$queryRaw<Customer[]>`
      SELECT * FROM "Customer"
      WHERE "name" ILIKE ${ilikeQuery}
         OR "email" ILIKE ${ilikeQuery}
         ${
           phoneQuery.length > 0 
             ? Prisma.sql`OR REGEXP_REPLACE("phone", '\\D', '', 'g') ILIKE ${ilikePhoneQuery}` 
             : Prisma.empty
         }
      ORDER BY "name" ASC
      LIMIT 10
    `;

    return results;
  },

  findById: async (id: string): Promise<Customer | null> => {
    return prisma.customer.findUnique({ where: { id } });
  },

  findByEmail: async (email: string): Promise<Customer | null> => {
    return prisma.customer.findFirst({ where: { email } });
  },

  create: async (data: Prisma.CustomerCreateInput): Promise<Customer> => {
    return prisma.customer.create({ data });
  },

  update: async (id: string, data: Prisma.CustomerUpdateInput): Promise<Customer> => {
    return prisma.customer.update({ where: { id }, data });
  }
};
