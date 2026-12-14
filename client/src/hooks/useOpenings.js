import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { openingsApi } from '../api/openings.js';

export const useOpenings = (params) =>
  useQuery({ queryKey: ['openings', 'list', params], queryFn: () => openingsApi.list(params), placeholderData: keepPreviousData });

export const useRecommended = () => useQuery({ queryKey: ['openings', 'recommended'], queryFn: openingsApi.recommended });

export const useOpening = (id) => useQuery({ queryKey: ['openings', 'detail', id], queryFn: () => openingsApi.get(id), enabled: Boolean(id) });

export const useCompanies = (params) =>
  useQuery({ queryKey: ['companies', params], queryFn: () => openingsApi.companies(params), placeholderData: keepPreviousData, staleTime: 5 * 60_000 });

export const useCompany = (slug) => useQuery({ queryKey: ['companies', 'detail', slug], queryFn: () => openingsApi.company(slug) });

const EMAIL_NOTE = {
  sent: 'A confirmation email is on its way.',
  off: 'Email confirmations are turned off in Settings.',
  failed: 'The confirmation email could not be sent.',
  disabled: null,
};

/** Apply + save, keeping every cached list of openings in step without a refetch storm. */
export function useOpeningActions() {
  const qc = useQueryClient();
  const patchCached = (id, patch) => {
    qc.setQueriesData({ queryKey: ['openings'] }, (data) => {
      if (!data) return data;
      if (Array.isArray(data.data)) return { ...data, data: data.data.map((o) => (o.id === id ? { ...o, ...patch } : o)) };
      if (data.id === id) return { ...data, ...patch };
      return data;
    });
    qc.setQueriesData({ queryKey: ['companies', 'detail'] }, (data) =>
      data?.openings ? { ...data, openings: data.openings.map((o) => (o.id === id ? { ...o, ...patch } : o)) } : data
    );
  };

  const apply = useMutation({
    mutationFn: (opening) => openingsApi.apply(opening.id),
    onSuccess: ({ application, email }, opening) => {
      patchCached(opening.id, { applicationId: application.id });
      qc.invalidateQueries({ queryKey: ['applications'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['openings', 'recommended'] });
      toast.success(`Applied to ${opening.company}`, { description: EMAIL_NOTE[email] ?? 'Added to your pipeline as Applied.' });
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleSave = useMutation({
    mutationFn: (opening) => (opening.saved ? openingsApi.unsave(opening.id) : openingsApi.save(opening.id)),
    onMutate: (opening) => patchCached(opening.id, { saved: !opening.saved }),
    onError: (err, opening) => {
      patchCached(opening.id, { saved: opening.saved });
      toast.error(err.message);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['openings', 'list'], refetchType: 'none' }),
  });

  return { apply, toggleSave };
}
