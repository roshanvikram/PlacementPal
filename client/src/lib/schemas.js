import { z } from 'zod';
import { STATUSES, TYPES, SOURCES, PRIORITIES, ROUND_TYPES, ROUND_RESULTS } from './constants.js';

const email = z.string().trim().min(1, 'Email is required').email('Enter a valid email');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

const strongPassword = z
  .string()
  .min(8, 'At least 8 characters')
  .max(72, 'At most 72 characters')
  .regex(/[A-Za-z]/, 'Include a letter')
  .regex(/\d/, 'Include a number');

const matchConfirm = (v) => v.password === v.confirmPassword;
const confirmError = { message: 'Passwords do not match', path: ['confirmPassword'] };

export const newPasswordSchema = z.object({ password: strongPassword, confirmPassword: z.string() }).refine(matchConfirm, confirmError);

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1, 'Current password is required'), password: strongPassword, confirmPassword: z.string() })
  .refine(matchConfirm, confirmError);

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
    email,
    college: z.string().trim().max(120).optional(),
    password: strongPassword,
    confirmPassword: z.string(),
  })
  .refine(matchConfirm, confirmError);

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  college: z.string().trim().max(120).optional(),
  graduationYear: z
    .union([z.literal(''), z.coerce.number().int().min(2000).max(2100)])
    .optional(),
  weeklyGoal: z.coerce.number().int().min(1, 'At least 1').max(50, 'At most 50'),
});

/** 0–4 score for the password strength meter. */
export function passwordStrength(pw = '') {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

// Form values are strings; empty strings mean "not set".
export const applicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required').max(100),
  role: z.string().trim().min(1, 'Role is required').max(100),
  type: z.enum(TYPES),
  status: z.enum(STATUSES),
  ctc: z
    .string()
    .trim()
    .refine((v) => v === '' || (!Number.isNaN(Number(v)) && Number(v) >= 0), 'Enter a positive number'),
  compensationUnit: z.enum(['LPA', 'per_month']),
  location: z.string().trim().max(100),
  jobLink: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https?:\/\/\S+\.\S+/.test(v), 'Enter a valid URL (https://…)'),
  source: z.enum(SOURCES),
  appliedOn: z.string(),
  deadline: z.string(),
  priority: z.enum(PRIORITIES),
  notes: z.string().max(2000, 'Keep notes under 2000 characters'),
});

export const roundSchema = z.object({
  type: z.enum(ROUND_TYPES),
  scheduledAt: z.string().min(1, 'Pick a date and time'),
  result: z.enum(ROUND_RESULTS),
  notes: z.string().max(1000, 'Keep notes under 1000 characters'),
});
