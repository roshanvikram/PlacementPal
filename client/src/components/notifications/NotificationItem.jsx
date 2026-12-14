import { AlarmClock, CalendarClock, CheckCircle2, ListTodo, MailQuestion, Users } from 'lucide-react';
import { formatRelative } from '../../lib/format.js';
import { cn } from '../../lib/cn.js';

const KIND = {
  deadline: { icon: CalendarClock, tint: 'bg-rose-500/12 text-rose-600 dark:text-rose-300' },
  round: { icon: Users, tint: 'bg-violet-500/12 text-violet-600 dark:text-violet-300' },
  result: { icon: CheckCircle2, tint: 'bg-amber-500/12 text-amber-600 dark:text-amber-300' },
  'follow-up': { icon: MailQuestion, tint: 'bg-sky-500/12 text-sky-600 dark:text-sky-300' },
  task: { icon: ListTodo, tint: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300' },
};

export function NotificationItem({ item, onClick, compact = false, action }) {
  const meta = KIND[item.kind] ?? { icon: AlarmClock, tint: 'bg-slate-500/10 text-slate-600' };
  const Icon = meta.icon;
  return (
    <div className={cn('flex items-start gap-3 rounded-xl transition-colors hover:bg-white/60 dark:hover:bg-white/5', compact ? 'p-2' : 'p-3')}>
      <button type="button" onClick={onClick} className="flex min-w-0 flex-1 items-start gap-3 text-left">
        <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', meta.tint)}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-medium text-slate-900 dark:text-white">{item.title}</span>
            {item.severity === 'high' && <span className="size-1.5 shrink-0 rounded-full bg-rose-500" aria-label="Urgent" />}
          </span>
          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
            {item.body} · {formatRelative(item.date)}
          </span>
        </span>
      </button>
      {action}
    </div>
  );
}
