import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { resourceApi } from '../api/resources.js';

/**
 * Generic list + create/update/remove hooks for a resource path ("tasks", "contacts", …).
 * Mutations invalidate the list and the notifications (overdue tasks show up there).
 */
export function useResource(path, params) {
  const api = resourceApi(path);
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: [path] });
    qc.invalidateQueries({ queryKey: ['stats', 'notifications'] });
  };

  const list = useQuery({ queryKey: [path, params ?? {}], queryFn: () => api.list(params) });
  const create = useMutation({ mutationFn: api.create, onSuccess: invalidate });
  const update = useMutation({ mutationFn: ({ id, body }) => api.update(id, body), onSuccess: invalidate });

  // Optimistic toggle/edit: patch the cached list immediately, roll back on error.
  const patchOptimistic = useMutation({
    mutationFn: ({ id, body }) => api.update(id, body),
    onMutate: async ({ id, body }) => {
      await qc.cancelQueries({ queryKey: [path] });
      const snapshots = qc.getQueriesData({ queryKey: [path] });
      qc.setQueriesData({ queryKey: [path] }, (old) => (Array.isArray(old) ? old.map((x) => (x.id === id ? { ...x, ...body } : x)) : old));
      return { snapshots };
    },
    onError: (_e, _v, ctx) => ctx?.snapshots.forEach(([k, d]) => qc.setQueryData(k, d)),
    onSettled: invalidate,
  });
  const remove = useMutation({ mutationFn: api.remove, onSuccess: invalidate });

  return { list, create, update, patchOptimistic, remove };
}
