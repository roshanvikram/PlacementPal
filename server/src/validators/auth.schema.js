import { BRANCHES } from '../data/catalogue.js';
import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Enter a valid email').max(254);
const currentYear = new Date().getFullYear();

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters') // bcrypt ignores bytes past 72
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email,
  password,
  college: z.string().trim().max(120).optional(),
  graduationYear: z.coerce
    .number()
    .int()
    .min(currentYear - 10)
    .max(currentYear + 8)
    .optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(72),
});

export const updateProfileSchema = registerSchema
  .pick({ name: true, college: true, graduationYear: true })
  .extend({
    weeklyGoal: z.coerce.number().int().min(1).max(50),
    skills: z.array(z.string().trim().min(1).max(40)).max(40),
    cgpa: z.coerce.number().min(0).max(10).nullable(),
    branch: z.enum(BRANCHES).nullable(),
    emailNotifications: z.boolean(),
  })
  .partial()
  .strict();

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ token: z.string().regex(/^[a-f\d]{64}$/, 'Invalid or expired reset link'), password })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required').max(72),
    newPassword: password,
  })
  .strict()
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: 'New password must be different',
    path: ['newPassword'],
  });

export const deleteAccountSchema = z
  .object({ password: z.string().min(1, 'Password is required').max(72) })
  .strict();
