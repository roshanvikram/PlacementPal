import { z } from 'zod';

const isValidTimeZone = (tz) => {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export const statsQuerySchema = z.object({
  tz: z.string().max(64).refine(isValidTimeZone, 'Unknown time zone').default('UTC'),
});
