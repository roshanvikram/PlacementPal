import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      // Retry once for network/5xx errors; a 4xx won't fix itself.
      retry: (failureCount, error) => {
        if (error?.status >= 400 && error?.status < 500) return false;
        return failureCount < 1;
      },
    },
    mutations: { retry: false },
  },
});

export const queryKeys = {
  me: ['auth', 'me'],
  applications: (params) => ['applications', 'list', params ?? {}],
  application: (id) => ['applications', 'detail', id],
  rounds: (applicationId) => ['rounds', applicationId],
  stats: (name) => ['stats', name],
};
