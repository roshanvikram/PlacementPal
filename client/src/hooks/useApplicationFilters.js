import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { STATUSES, TYPES } from '../lib/constants.js';

const DEFAULT_SORT = '-createdAt';

/** Filters live in the URL (?q=&status=OA,Interview&type=&from=&to=&sort=&page=) so they survive refresh and can be shared. */
export function useApplicationFilters() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(
    () => ({
      q: params.get('q') ?? '',
      status: (params.get('status') ?? '').split(',').filter((s) => STATUSES.includes(s)),
      type: TYPES.includes(params.get('type')) ? params.get('type') : '',
      from: params.get('from') ?? '',
      to: params.get('to') ?? '',
      sort: params.get('sort') ?? DEFAULT_SORT,
      page: Math.max(1, Number(params.get('page')) || 1),
    }),
    [params]
  );

  const setFilters = useCallback(
    (patch) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            const v = Array.isArray(value) ? value.join(',') : String(value ?? '');
            if (!v || (key === 'sort' && v === DEFAULT_SORT) || (key === 'page' && v === '1')) next.delete(key);
            else next.set(key, v);
          }
          // Any filter change other than paging goes back to page 1.
          if (!('page' in patch)) next.delete('page');
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const clearFilters = useCallback(() => setParams({}, { replace: true }), [setParams]);

  const activeCount = [filters.q, filters.status.length, filters.type, filters.from, filters.to].filter(Boolean).length;

  // Query params for the API. `to` is a date, so include that whole day.
  const apiParams = useMemo(
    () => ({
      q: filters.q || undefined,
      status: filters.status,
      type: filters.type || undefined,
      from: filters.from ? new Date(`${filters.from}T00:00`).toISOString() : undefined,
      to: filters.to ? new Date(`${filters.to}T23:59:59.999`).toISOString() : undefined,
      sort: filters.sort,
    }),
    [filters]
  );

  return { filters, setFilters, clearFilters, activeCount, apiParams };
}
