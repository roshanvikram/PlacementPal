import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { applicationsApi } from '../api/applications.js';
import { roundsApi } from '../api/rounds.js';
import { queryKeys } from '../lib/queryClient.js';

// Anything that changes an application can change the dashboard numbers too.
function invalidateAll(qc) {
  qc.invalidateQueries({ queryKey: ['applications'] });
  qc.invalidateQueries({ queryKey: ['stats'] });
}

export function useApplications(params, options = {}) {
  return useQuery({
    queryKey: queryKeys.applications(params),
    queryFn: () => applicationsApi.list(params),
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
    ...options,
  });
}

export function useApplication(id) {
  return useQuery({
    queryKey: queryKeys.application(id),
    queryFn: () => applicationsApi.get(id),
    enabled: Boolean(id),
  });
}

export function useCreateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: applicationsApi.create,
    onSuccess: () => invalidateAll(qc),
  });
}

export function useUpdateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => applicationsApi.update(id, body),
    onSuccess: (app) => {
      qc.setQueryData(queryKeys.application(app.id), app);
      invalidateAll(qc);
    },
  });
}

/**
 * Optimistic status change for kanban drag & drop:
 * 1. cancel in-flight list fetches, 2. snapshot every cached list,
 * 3. patch the card in place, 4. on error restore the snapshots.
 */
export function useUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => applicationsApi.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['applications'] });
      const snapshots = qc.getQueriesData({ queryKey: ['applications'] });
      qc.setQueriesData({ queryKey: ['applications', 'list'] }, (old) =>
        old ? { ...old, items: old.items.map((a) => (a.id === id ? { ...a, status } : a)) } : old
      );
      qc.setQueryData(queryKeys.application(id), (old) => (old ? { ...old, status } : old));
      return { snapshots };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSuccess: (app) => qc.setQueryData(queryKeys.application(app.id), app),
    onSettled: () => invalidateAll(qc),
  });
}

export function useDeleteApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => applicationsApi.remove(id),
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: queryKeys.application(id) });
      qc.removeQueries({ queryKey: queryKeys.rounds(id) });
      invalidateAll(qc);
    },
  });
}

export function useRounds(applicationId) {
  return useQuery({
    queryKey: queryKeys.rounds(applicationId),
    queryFn: () => roundsApi.list(applicationId),
    enabled: Boolean(applicationId),
  });
}

export function useRoundMutations(applicationId) {
  const qc = useQueryClient();
  const onSuccess = () => {
    qc.invalidateQueries({ queryKey: queryKeys.rounds(applicationId) });
    qc.invalidateQueries({ queryKey: ['stats'] });
  };
  return {
    create: useMutation({ mutationFn: (body) => roundsApi.create(applicationId, body), onSuccess }),
    update: useMutation({ mutationFn: ({ id, body }) => roundsApi.update(id, body), onSuccess }),
    remove: useMutation({ mutationFn: (id) => roundsApi.remove(id), onSuccess }),
  };
}
