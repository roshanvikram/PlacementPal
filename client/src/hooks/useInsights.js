import { useQuery } from '@tanstack/react-query';
import { extraApi } from '../api/resources.js';
import { useDismissed } from '../lib/dismissStore.js';

export const useGoals = () => useQuery({ queryKey: ['stats', 'goals'], queryFn: extraApi.goals });

// All current reminders (refreshed every minute) plus the ones the user hasn't dismissed.
export function useNotifications() {
  const dismissed = useDismissed();
  const query = useQuery({ queryKey: ['stats', 'notifications'], queryFn: extraApi.notifications, refetchInterval: 60_000 });
  const all = query.data ?? [];
  return { ...query, all, data: all.filter((n) => !dismissed.has(n.id)) };
}

export const useRoundsInRange = (from, to) =>
  useQuery({
    queryKey: ['rounds', 'range', from, to],
    queryFn: () => extraApi.roundsInRange(from, to),
    enabled: Boolean(from && to),
  });
