import { useDroppable } from '@dnd-kit/core';
import { STATUS_META } from '../../lib/constants.js';
import { cn } from '../../lib/cn.js';

export function KanbanColumn({ status, count, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = STATUS_META[status];

  return (
    <section
      ref={setNodeRef}
      aria-label={`${meta.label} column, ${count} applications`}
      className={cn(
        'flex min-h-[min(60dvh,560px)] w-[280px] shrink-0 flex-col rounded-2xl border border-white/50 bg-white/30 p-2.5 backdrop-blur-md transition-colors dark:border-white/5 dark:bg-white/[0.03]',
        isOver && 'border-indigo-400/60 bg-indigo-500/10 dark:bg-indigo-500/10'
      )}
    >
      <header className="flex items-center gap-2 px-1.5 pt-1 pb-3">
        <span className={cn('size-2 rounded-full', meta.dot)} aria-hidden="true" />
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{meta.label}</h2>
        <span className="ml-auto rounded-full bg-slate-900/5 px-2 py-0.5 text-xs font-medium text-slate-500 tabular dark:bg-white/10 dark:text-slate-400">
          {count}
        </span>
      </header>
      <div className="flex min-h-24 flex-1 flex-col gap-2.5">{children}</div>
    </section>
  );
}
