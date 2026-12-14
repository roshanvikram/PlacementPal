import { z } from 'zod';
import { APPLICATION_TYPES } from '../models/constants.js';
import { WORK_MODES } from '../models/Opening.js';

const csvList = (values) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? v.split(',').filter(Boolean) : v),
    z.array(z.enum(values)).max(values.length).optional()
  );
const flag = z.preprocess((v) => v === 'true' || v === '1' || v === true, z.boolean()).optional();

export const openingQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    type: csvList(APPLICATION_TYPES),
    mode: csvList(WORK_MODES),
    sector: z.string().trim().max(40).optional(),
    location: z.string().trim().max(40).optional(),
    company: z.string().trim().max(80).optional(),
    eligible: flag,
    saved: flag,
    hideApplied: flag,
    includeClosed: flag,
    sort: z.enum(['match', 'chance', 'deadline', 'pay', 'newest']).default('match'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(60).default(24),
  })
  .strict();

export const companyQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    sector: z.string().trim().max(40).optional(),
  })
  .strict();

export const slugParams = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/, 'Invalid company') });
