import { STATUS_META } from '../../lib/constants.js';
import { cn } from '../../lib/cn.js';

export function Badge({ className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        className ?? 'bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-300'
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }) {
  const meta = STATUS_META[status] ?? STATUS_META.Wishlist;
  return (
    <Badge className={cn(meta.badge, className)}>
      <span className={cn('size-1.5 rounded-full', meta.dot)} aria-hidden="true" />
      {meta.label}
    </Badge>
  );
}
