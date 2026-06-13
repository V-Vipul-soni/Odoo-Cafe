import { userRepository } from '../repositories/user.repository';
import { prisma } from '../utils/prisma';
import bcryptjs from 'bcryptjs';
import { Prisma } from '@prisma/client';

export const employeeService = {
  listEmployees: async () => {
    const users = await userRepository.findAll(true); // Include archived to see status
    return users.map(({ passwordHash, ...safeUser }) => safeUser);
  },

  createEmployee: async (data: Prisma.UserCreateInput) => {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('Email already in use');
    }

    const hashedPassword = bcryptjs.hashSync(data.passwordHash, 10);
    const user = await userRepository.create({
      ...data,
      passwordHash: hashedPassword,
    });

    const { passwordHash, ...safeUser } = user;
    return safeUser;
  },

  changePassword: async (requesterId: string, targetId: string, newPasswordString: string) => {
    // Admin can change anyone's password. No explicit self check needed since admins can reset their own.
    const user = await userRepository.findById(targetId);
    if (!user) throw new Error('User not found');

    const hashedPassword = bcryptjs.hashSync(newPasswordString, 10);
    await userRepository.updatePassword(targetId, hashedPassword);
    return true;
  },

  archiveEmployee: async (requesterId: string, targetId: string) => {
    if (requesterId === targetId) {
      throw new Error('You cannot archive your own account');
    }
    const user = await userRepository.findById(targetId);
    if (!user) throw new Error('User not found');

    await userRepository.archive(targetId);
    return true;
  },

  deleteEmployee: async (requesterId: string, targetId: string) => {
    if (requesterId === targetId) {
      throw new Error('You cannot delete your own account');
    }
    const user = await userRepository.findById(targetId);
    if (!user) throw new Error('User not found');

    const orderCount = await prisma.order.count({ where: { createdByUserId: targetId } });
    if (orderCount > 0) {
      throw new Error('User has order history — archive instead');
    }

    await userRepository.delete(targetId);
    return true;
  },
};
