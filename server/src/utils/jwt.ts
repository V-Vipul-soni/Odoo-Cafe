import jwt from 'jsonwebtoken';
import { Request } from 'express';

if (!process.env.JWT_SECRET) {
  throw new Error('FATAL ERROR: process.env.JWT_SECRET is not defined');
}
const JWT_SECRET = process.env.JWT_SECRET;

export const signToken = (payload: { userId: string; role: string }): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
};

export const verifyToken = (token: string): { userId: string; role: string } | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
    return decoded;
  } catch (error) {
    return null;
  }
};

export const getTokenFromHeader = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};
