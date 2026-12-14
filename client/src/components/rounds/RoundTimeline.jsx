import { motion } from 'framer-motion';
import { Pencil, Trash2, Users } from 'lucide-react';
import { ROUND_RESULT_META } from '../../lib/constants.js';
import { formatDateTime, formatRelative } from '../../lib/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { cn } from '../../lib/cn.js';

export function RoundTimeline({ rounds, onEdit, onDelete, onAdd }) {
  if (!rounds.length) {
    return (
      <EmptyState
        icon={Users}
        title="No rounds yet"
        description="Log OAs, technical and HR rounds to keep track of how far you've come."
        action={<Button variant="secondary" onClick={onAdd}>Add first round</Button>}
      />
    );
  }

  return (
    <motion.ol
      className="relative ml-3 border-l-2 border-dashed border-slate-200 dark:border-white/10"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.05 } } }}
    >
      {rounds.map((r, i) => {
        const meta = ROUND_RESULT_META[r.result];
        return (
          <motion.li key={r.id} variants={{ hidden: { opacity: 0, x: -6 }, show: { opacity: 1, x: 0 } }} className="relative pb-6 pl-7 last:pb-0">
            <span className={cn('absolute top-1 -left-[9px] size-4 rounded-full ring-4', meta.node)} aria-hidden="true" />
            <div className="group flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-400">Round {i + 1}</p>
                <h3 className="font-semibold text-slate-900 dark:text-white">{r.type}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatDateTime(r.scheduledAt)} · {formatRelative(r.scheduledAt)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Badge className={meta.badge}>{r.result}</Badge>
                <Button variant="ghost" size="icon-sm" onClick={() => onEdit(r)} aria-label={`Edit ${r.type} round`}>
                  <Pencil className="size-3.5" aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => onDelete(r)} aria-label={`Delete ${r.type} round`}>
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
            {r.notes && <p className="mt-2 rounded-xl bg-white/50 px-3 py-2 text-sm whitespace-pre-wrap text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">{r.notes}</p>}
          </motion.li>
        );
      })}
    </motion.ol>
  );
}
