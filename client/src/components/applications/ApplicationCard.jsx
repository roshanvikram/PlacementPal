import { forwardRef } from 'react';
import { CalendarClock, Flag, IndianRupee, MapPin } from 'lucide-react';
import { countdown, formatCTC, formatDate } from '../../lib/format.js';
import { PRIORITY_META } from '../../lib/constants.js';
import { CompanyAvatar } from '../ui/CompanyAvatar.jsx';
import { Badge } from '../ui/Badge.jsx';
import { cn } from '../../lib/cn.js';

const CLOSED = ['Offer', 'Rejected', 'Withdrawn'];

export const ApplicationCard = forwardRef(function ApplicationCard({ app, dragging, overlay, className, ...props }, ref) {
  const deadline = app.deadline && !CLOSED.includes(app.status) ? countdown(app.deadline) : null;

  return (
    <article
      ref={ref}
      className={cn(
        'glass glass-hover group cursor-grab touch-none p-3.5 select-none active:cursor-grabbing',
        dragging && 'opacity-40',
        overlay && 'rotate-[1.5deg] shadow-2xl ring-2 ring-indigo-400/50',
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        <CompanyAvatar name={app.company} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">{app.company}</h3>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{app.role}</p>
        </div>
        <Flag className={cn('size-3.5 shrink-0', PRIORITY_META[app.priority])} aria-label={`${app.priority} priority`} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Badge>{app.type}</Badge>
        {app.ctc != null && (
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-600 tabular dark:text-slate-300">
            <IndianRupee className="size-3" aria-hidden="true" />
            {formatCTC(app.ctc, app.compensationUnit).replace('₹', '')}
          </span>
        )}
      </div>
      {(deadline || app.location) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          {app.location ? (
            <span className="flex min-w-0 items-center gap-1 truncate">
              <MapPin className="size-3 shrink-0" aria-hidden="true" />
              {app.location}
            </span>
          ) : (
            <span />
          )}
          {deadline && (
            <span
              title={`Deadline ${formatDate(app.deadline, 'd MMM, h:mm a')}`}
              className={cn(
                'flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-medium',
                deadline.urgent ? 'bg-rose-500/12 text-rose-600 dark:text-rose-300' : 'bg-slate-500/10'
              )}
            >
              <CalendarClock className="size-3" aria-hidden="true" />
              {deadline.label}
            </span>
          )}
        </div>
      )}
    </article>
  );
});
