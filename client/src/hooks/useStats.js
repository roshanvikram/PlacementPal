import { useQuery } from '@tanstack/react-query';
import { statsApi } from '../api/stats.js';
import { queryKeys } from '../lib/queryClient.js';

export const useOverview = () => useQuery({ queryKey: queryKeys.stats('overview'), queryFn: statsApi.overview });
export const useActivity = () => useQuery({ queryKey: queryKeys.stats('activity'), queryFn: statsApi.activity });
export const useUpcoming = () => useQuery({ queryKey: queryKeys.stats('upcoming'), queryFn: statsApi.upcoming });
export const useRecent = () => useQuery({ queryKey: queryKeys.stats('recent'), queryFn: statsApi.recent });
