import { z } from 'zod';

// Same short wording as the API (see server/src/config/zod.js); messages set on a schema still win.
z.config({
  customError: (issue) => (issue.code === 'invalid_type' && issue.input === undefined ? 'Required' : undefined),
});
