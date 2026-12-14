/**
 * Maps a normalized API error onto react-hook-form fields.
 * Field-level details go under their input; anything else becomes a form-level message.
 * Returns true if at least one field error was set.
 */
export function applyServerErrors(error, setError, fieldMap = {}) {
  let matched = false;
  for (const d of error?.details ?? []) {
    const field = fieldMap[d.path] ?? d.path;
    if (field) {
      setError(field, { type: 'server', message: d.message });
      matched = true;
    }
  }
  if (error?.code === 'CONFLICT' && fieldMap.CONFLICT) {
    setError(fieldMap.CONFLICT, { type: 'server', message: error.message });
    matched = true;
  }
  if (!matched) setError('root.server', { type: 'server', message: error?.message ?? 'Something went wrong' });
  return matched;
}
