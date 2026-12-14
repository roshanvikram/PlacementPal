import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { applicationsApi } from '../api/applications.js';
import { queryKeys } from '../lib/queryClient.js';

const UNDO_MS = 5000;

// Deletes waiting out their undo window. If the tab closes first, send them anyway
// with keepalive so the browser finishes the request after the page is gone.
const pending = new Map(); // id -> timer
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    const base = import.meta.env.VITE_API_URL || '/api/v1';
    for (const [id, timer] of pending) {
      clearTimeout(timer);
      fetch(`${base}/applications/${id}`, { method: 'DELETE', credentials: 'include', keepalive: true });
    }
    pending.clear();
  });
}

/**
 * Delete with a 5s undo window.
 * The card disappears immediately, but the DELETE request is only sent once the
 * window passes — so "Undo" restores everything, including the rounds that the
 * server would otherwise cascade-delete. Timers live outside React, so the delete
 * still happens if the user navigates away.
 */
export function useDeleteWithUndo() {
  const qc = useQueryClient();

  return useCallback(
    (app) => {
      const snapshots = qc.getQueriesData({ queryKey: ['applications', 'list'] });
      qc.setQueriesData({ queryKey: ['applications', 'list'] }, (old) =>
        old ? { ...old, items: old.items.filter((a) => a.id !== app.id), meta: { ...old.meta, total: old.meta.total - 1 } } : old
      );

      let undone = false;
      const restore = () => snapshots.forEach(([key, data]) => qc.setQueryData(key, data));

      const timer = setTimeout(async () => {
        pending.delete(app.id);
        if (undone) return;
        try {
          await applicationsApi.remove(app.id);
          qc.removeQueries({ queryKey: queryKeys.application(app.id) });
          qc.removeQueries({ queryKey: queryKeys.rounds(app.id) });
        } catch (err) {
          restore();
          toast.error(`Couldn't delete ${app.company}: ${err.message}`);
        } finally {
          qc.invalidateQueries({ queryKey: ['applications'] });
          qc.invalidateQueries({ queryKey: ['stats'] });
        }
      }, UNDO_MS);
      pending.set(app.id, timer);

      toast(`Deleted ${app.company}`, {
        duration: UNDO_MS,
        action: {
          label: 'Undo',
          onClick: () => {
            undone = true;
            clearTimeout(timer);
            pending.delete(app.id);
            restore();
            toast.success(`Restored ${app.company}`);
          },
        },
      });
    },
    [qc]
  );
}
