// Authentication Validation Schemas (Zod)

import { z } from 'zod';
import { StreamType } from '@prisma/client';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phoneNumber: z.string().min(9, 'Phone number must be at least 9 digits').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  gradeLevel: z.number().int().min(9).max(12).optional(),
  stream: z.nativeEnum(StreamType).optional(),
}).refine((data) => data.email || data.phoneNumber, {
  message: 'Either email or phone number must be provided for registration',
  path: ['email'],
});

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
