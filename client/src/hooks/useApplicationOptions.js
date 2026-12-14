import { useApplications } from './useApplications.js';

// <option>s for "link to application" selects.
export function useApplicationOptions(enabled = true) {
  const { data } = useApplications({ limit: 200, sort: 'company' }, { enabled });
  return (data?.items ?? []).map((a) => ({ value: a.id, label: `${a.company} — ${a.role}` }));
}
