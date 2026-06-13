import { customerRepository } from '../repositories/customer.repository';
import { Prisma } from '@prisma/client';

export const customerService = {
  searchCustomers: async (query: string) => {
    return customerRepository.search(query);
  },

  createCustomer: async (data: { name: string, email?: string, phone?: string }) => {
    if (data.email) {
      const existing = await customerRepository.findByEmail(data.email);
      if (existing) {
        throw new Error('A customer with this email already exists');
      }
    }
    
    // ensure optional fields are truly null if empty string
    const createData: Prisma.CustomerCreateInput = {
      name: data.name,
      email: data.email?.trim() || null,
      phone: data.phone?.trim() || null
    };

    return customerRepository.create(createData);
  },

  updateCustomer: async (id: string, data: { name?: string, email?: string, phone?: string }) => {
    const existing = await customerRepository.findById(id);
    if (!existing) throw new Error('Customer not found');

    if (data.email && data.email !== existing.email) {
      const emailConflict = await customerRepository.findByEmail(data.email);
      if (emailConflict && emailConflict.id !== id) {
        throw new Error('A customer with this email already exists');
      }
    }

    const updateData: Prisma.CustomerUpdateInput = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.email !== undefined) updateData.email = data.email?.trim() || null;
    if (data.phone !== undefined) updateData.phone = data.phone?.trim() || null;

    return customerRepository.update(id, updateData);
  }
};
