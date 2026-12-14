import { z } from 'zod';
import { objectId } from './common.js';
import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  COMPENSATION_UNITS,
  SOURCES,
  PRIORITIES,
} from '../models/constants.js';

const optionalText = (max) => z.string().trim().max(max).optional();
// Forms send '' for empty optional fields; treat that as "not set".
const emptyToNull = (v) => (v === '' ? null : v);
const optionalDate = z.preprocess(emptyToNull, z.coerce.date().nullable().optional());

export const createApplicationSchema = z
  .object({
    company: z.string().trim().min(1, 'Company is required').max(100),
    role: z.string().trim().min(1, 'Role is required').max(100),
    type: z.enum(APPLICATION_TYPES).optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
    ctc: z.preprocess(emptyToNull, z.coerce.number().min(0).max(10_000_000).nullable().optional()),
    compensationUnit: z.enum(COMPENSATION_UNITS).optional(),
    location: optionalText(100),
    jobLink: z.preprocess(
      emptyToNull,
      z
        .string()
        .trim()
        .url('Enter a valid URL')
        .max(500)
        .refine((u) => /^https?:\/\//i.test(u), 'URL must start with http(s)://')
        .nullable()
        .optional()
    ),
    source: z.enum(SOURCES).optional(),
    appliedOn: optionalDate,
    deadline: optionalDate,
    priority: z.enum(PRIORITIES).optional(),
    notes: z.string().max(2000).optional(),
  })
  .strict();

export const updateApplicationSchema = createApplicationSchema
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, 'Provide at least one field to update');

export const updateStatusSchema = z.object({ status: z.enum(APPLICATION_STATUSES) }).strict();

// "Interview,Offer" or ["Interview","Offer"] → ["Interview","Offer"]
const csvEnum = (values) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? v.split(',').filter(Boolean) : v),
    z.array(z.enum(values)).optional()
  );

export const SORTABLE_FIELDS = [
  'createdAt',
  'updatedAt',
  'company',
  'role',
  'deadline',
  'appliedOn',
  'ctc',
  'status',
];

export const listQuerySchema = z
  .object({
    status: csvEnum(APPLICATION_STATUSES),
    type: csvEnum(APPLICATION_TYPES),
    q: z.string().trim().max(100).optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    sort: z
      .string()
      .refine((s) => SORTABLE_FIELDS.includes(s.replace(/^-/, '')), 'Unsupported sort field')
      .default('-createdAt'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(200).default(20),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '"from" must be before "to"',
    path: ['from'],
  });

export const bulkActionSchema = z
  .object({
    ids: z.array(objectId).min(1, 'Select at least one application').max(200),
    action: z.enum(['status', 'delete']),
    status: z.enum(APPLICATION_STATUSES).optional(),
  })
  .strict()
  .refine((b) => b.action !== 'status' || b.status, {
    message: 'Status is required',
    path: ['status'],
  });

// Rows are validated one by one in the controller, so only the shape is checked here.
export const importSchema = z
  .object({
    items: z
      .array(z.record(z.string(), z.unknown()))
      .min(1, 'Nothing to import')
      .max(200, 'Import at most 200 rows at a time'),
  })
  .strict();
