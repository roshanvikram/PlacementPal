import { useQuery } from '@tanstack/react-query';
import { useNotifications } from './useInsights.js';
import { resourceApi } from '../api/resources.js';

// Small counts shown next to sidebar items.
export function useNavBadges() {
  const notifications = useNotifications();
  const openTasks = useQuery({ queryKey: ['tasks', { done: 'false' }], queryFn: () => resourceApi('tasks').list({ done: 'false' }) });
  return {
    notifications: notifications.data?.length ?? 0,
    tasks: openTasks.data?.length ?? 0,
  };
}
