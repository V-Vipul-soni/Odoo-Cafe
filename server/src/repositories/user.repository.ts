import { prisma } from '../utils/prisma';
import { User, Prisma } from '@prisma/client';

export const userRepository = {
  findByEmail: async (email: string): Promise<User | null> => {
    return prisma.user.findUnique({ where: { email } });
  },
  findById: async (id: string): Promise<User | null> => {
    return prisma.user.findUnique({ where: { id } });
  },
  create: async (data: Prisma.UserCreateInput): Promise<User> => {
    return prisma.user.create({ data });
  },
  findAll: async (includeArchived: boolean = false): Promise<User[]> => {
    return prisma.user.findMany({
      where: includeArchived ? undefined : { isArchived: false },
      orderBy: { createdAt: 'desc' },
    });
  },
  updatePassword: async (id: string, passwordHash: string): Promise<User> => {
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  },
  archive: async (id: string): Promise<User> => {
    return prisma.user.update({
      where: { id },
      data: { isArchived: true },
    });
  },
  delete: async (id: string): Promise<void> => {
    await prisma.user.delete({ where: { id } });
  },
};
