import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { STATUS_META } from '../../lib/constants.js';
import { formatRelative } from '../../lib/format.js';
import { EmptyState } from '../ui/EmptyState.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import { cn } from '../../lib/cn.js';

export function RecentActivity({ items }) {
  if (!items.length) {
    return <EmptyState icon={History} title="No activity yet" description="Status changes will appear here as you move applications along." />;
  }
  return (
    <ol className="relative ml-1.5 border-l border-slate-200 dark:border-white/10">
      {items.map((item) => (
        <li key={`${item.applicationId}-${item.changedAt}`} className="relative pb-4 pl-5 last:pb-0">
          <span
            className={cn('absolute top-1.5 -left-[5px] size-2.5 rounded-full ring-4 ring-white/70 dark:ring-[#0b0d17]', STATUS_META[item.status]?.dot)}
            aria-hidden="true"
          />
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <Link to={`/applications/${item.applicationId}`} className="font-medium text-slate-900 hover:underline dark:text-white">
              {item.company}
            </Link>{' '}
            moved to <StatusBadge status={item.status} className="mx-0.5" />
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {item.role} · <time dateTime={item.changedAt}>{formatRelative(item.changedAt)}</time>
          </p>
        </li>
      ))}
    </ol>
  );
}
