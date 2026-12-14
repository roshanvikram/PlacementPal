import { z } from 'zod';
import { ROUND_TYPES, ROUND_RESULTS } from '../models/constants.js';
import { objectId } from './common.js';

export const createRoundSchema = z
  .object({
    type: z.enum(ROUND_TYPES),
    scheduledAt: z.coerce.date({ errorMap: () => ({ message: 'Enter a valid date' }) }),
    result: z.enum(ROUND_RESULTS).optional(),
    notes: z.string().max(1000).optional(),
  })
  .strict();

export const updateRoundSchema = createRoundSchema
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, 'Provide at least one field to update');

export const roundParams = z.object({ roundId: objectId });
