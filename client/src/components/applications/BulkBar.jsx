import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Trash2, X } from 'lucide-react';
import { extraApi } from '../../api/resources.js';
import { STATUSES } from '../../lib/constants.js';
import { Button } from '../ui/Button.jsx';
import { ConfirmDialog } from '../ui/Modal.jsx';

/** Floating bar shown while table rows are selected: change status or delete them together. */
export function BulkBar({ ids, onDone }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const count = ids.length;

  const run = async (body, message) => {
    setBusy(true);
    try {
      const { affected } = await extraApi.bulk({ ids, ...body });
      toast.success(message(affected));
      qc.invalidateQueries({ queryKey: ['applications'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            role="toolbar"
            aria-label="Bulk actions"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="glass-strong fixed inset-x-3 bottom-24 z-40 mx-auto flex max-w-xl flex-wrap items-center gap-2 p-2 pl-4 md:bottom-6"
          >
            <span className="text-sm font-medium text-slate-900 tabular dark:text-white">{count} selected</span>
            <select
              aria-label="Move selected to status"
              disabled={busy}
              value=""
              onChange={(e) => e.target.value && run({ action: 'status', status: e.target.value }, (n) => `Moved ${n} to ${e.target.value}`)}
              className="ml-auto h-9 rounded-xl border border-slate-900/10 bg-white/80 px-2 text-sm dark:border-white/10 dark:bg-slate-900/60 dark:text-white"
            >
              <option value="">Move to…</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <Button variant="danger" size="sm" onClick={() => setConfirming(true)} disabled={busy}>
              <Trash2 className="size-3.5" aria-hidden="true" /> Delete
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={onDone} aria-label="Clear selection">
              <X className="size-4" aria-hidden="true" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Delete ${count} application${count === 1 ? '' : 's'}?`}
        description="Their interview rounds are deleted too. This can’t be undone."
        loading={busy}
        onConfirm={() => run({ action: 'delete' }, (n) => `Deleted ${n} application${n === 1 ? '' : 's'}`)}
      />
    </>
  );
}
