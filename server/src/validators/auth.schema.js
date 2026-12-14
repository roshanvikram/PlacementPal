import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Enter a valid email').max(254);
const currentYear = new Date().getFullYear();

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters') // bcrypt ignores bytes past 72
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/\d/, 'Password must contain a number'),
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
  .partial()
  .strict();
