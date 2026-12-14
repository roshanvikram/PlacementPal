import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarCheck, CalendarClock, Users } from 'lucide-react';
import { countdown, formatDateTime } from '../../lib/format.js';
import { CompanyAvatar } from '../ui/CompanyAvatar.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { cn } from '../../lib/cn.js';

export function UpcomingList({ items }) {
  if (!items.length) {
    return <EmptyState icon={CalendarCheck} title="Nothing in the next 7 days" description="Deadlines and interview rounds will show up here." />;
  }

  return (
    <motion.ul className="flex flex-col gap-1" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.04 } } }}>
      {items.map((item) => {
        const chip = countdown(item.date);
        const isRound = item.kind === 'round';
        return (
          <motion.li key={item.id} variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}>
            <Link
              to={`/applications/${item.applicationId}`}
              className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/60 dark:hover:bg-white/5"
            >
              <CompanyAvatar name={item.company} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                  {item.company} <span className="font-normal text-slate-500 dark:text-slate-400">· {item.role}</span>
                </p>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {isRound ? <Users className="size-3.5" aria-hidden="true" /> : <CalendarClock className="size-3.5" aria-hidden="true" />}
                  {isRound ? `${item.roundType} round` : 'Application deadline'} · {formatDateTime(item.date)}
                </p>
              </div>
              <span
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium tabular ring-1 ring-inset',
                  chip.urgent
                    ? 'bg-rose-500/12 text-rose-700 ring-rose-500/25 dark:text-rose-300'
                    : 'bg-indigo-500/10 text-indigo-700 ring-indigo-500/20 dark:text-indigo-300'
                )}
              >
                {chip.label}
              </span>
            </Link>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
