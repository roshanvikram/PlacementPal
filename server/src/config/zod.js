import { z } from 'zod';

// zod 4 reworded its default messages ("Invalid input: expected string, received undefined").
// Keep the short wording the API and client have always used. Messages set on a schema still win.
z.config({
  customError: (issue) => {
    if (issue.code === 'invalid_type' && issue.input === undefined) return 'Required';
    if (issue.code === 'unrecognized_keys')
      return `Unrecognized key(s) in object: ${issue.keys.map((k) => `'${k}'`).join(', ')}`;
    return undefined;
  },
});
