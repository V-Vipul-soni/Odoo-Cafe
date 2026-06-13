import { userRepository } from '../repositories/user.repository';
import { signToken } from '../utils/jwt';
import bcryptjs from 'bcryptjs';
import { Prisma } from '@prisma/client';

export const authService = {
  signup: async (data: Prisma.UserCreateInput) => {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('Email already in use');
    }

    const hashedPassword = bcryptjs.hashSync(data.passwordHash, 10);
    const user = await userRepository.create({
      ...data,
      passwordHash: hashedPassword,
    });

    const token = signToken({ userId: user.id, role: user.role });
    const { passwordHash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  },

  login: async (email: string, passwordString: string) => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (user.isArchived) {
      throw new Error('Account is deactivated');
    }

    const isMatch = bcryptjs.compareSync(passwordString, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const token = signToken({ userId: user.id, role: user.role });
    const { passwordHash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  },

  getMe: async (userId: string) => {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },
};
