import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { CalendarClock, ChevronLeft, ChevronRight, ListTodo, Users } from 'lucide-react';
import { useApplications } from '../hooks/useApplications.js';
import { useRoundsInRange } from '../hooks/useInsights.js';
import { useResource } from '../hooks/useResource.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { ErrorState } from '../components/ui/EmptyState.jsx';
import { cn } from '../lib/cn.js';

const KIND = {
  deadline: { label: 'Deadline', dot: 'bg-rose-500', chip: 'bg-rose-500/12 text-rose-700 dark:text-rose-300', icon: CalendarClock },
  round: { label: 'Round', dot: 'bg-violet-500', chip: 'bg-violet-500/12 text-violet-700 dark:text-violet-300', icon: Users },
  task: { label: 'Task', dot: 'bg-sky-500', chip: 'bg-sky-500/12 text-sky-700 dark:text-sky-300', icon: ListTodo },
};
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Calendar() {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(() => new Date());

  // The visible grid runs Monday-to-Sunday, so it can include days of the next/previous month.
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const apps = useApplications({ limit: 200 });
  const rounds = useRoundsInRange(gridStart.toISOString(), gridEnd.toISOString());
  const tasks = useResource('tasks').list;

  const events = useMemo(() => {
    const list = [];
    for (const a of apps.data?.items ?? []) {
      if (a.deadline) list.push({ id: `d-${a.id}`, kind: 'deadline', date: new Date(a.deadline), title: a.company, sub: a.role, link: `/applications/${a.id}` });
    }
    for (const r of rounds.data ?? []) {
      list.push({ id: `r-${r.id}`, kind: 'round', date: new Date(r.scheduledAt), title: `${r.application.company}`, sub: `${r.type} round · ${r.result}`, link: `/applications/${r.application.id}` });
    }
    for (const t of tasks.data ?? []) {
      if (t.dueDate && !t.done) list.push({ id: `t-${t.id}`, kind: 'task', date: new Date(t.dueDate), title: t.title, sub: t.application?.company ?? 'Task', link: '/tasks' });
    }
    return list.sort((a, b) => a.date - b.date);
  }, [apps.data, rounds.data, tasks.data]);

  const onDay = (day) => events.filter((e) => isSameDay(e.date, day));
  const selectedEvents = onDay(selected);
  const loading = apps.isPending || rounds.isPending || tasks.isPending;
  const error = apps.error || rounds.error || tasks.error;
  const monthCount = events.filter((e) => isSameMonth(e.date, month)).length;

  return (
    <>
      <PageHeader
        title="Calendar"
        description={`${monthCount} event${monthCount === 1 ? '' : 's'} in ${format(month, 'MMMM')}`}
        actions={
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="icon" onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setMonth(startOfMonth(new Date()));
                setSelected(new Date());
              }}
            >
              Today
            </Button>
            <Button variant="secondary" size="icon" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month">
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        }
      />
      {error ? (
        <GlassCard>
          <ErrorState error={error} onRetry={() => (apps.refetch(), rounds.refetch(), tasks.refetch())} />
        </GlassCard>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <GlassCard className="p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{format(month, 'MMMM yyyy')}</h2>
              <div className="hidden gap-3 text-xs text-slate-500 sm:flex">
                {Object.entries(KIND).map(([k, v]) => (
                  <span key={k} className="flex items-center gap-1.5">
                    <span className={cn('size-2 rounded-full', v.dot)} /> {v.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={month.toISOString()}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-7 gap-1"
                role="grid"
                aria-label={format(month, 'MMMM yyyy')}
              >
                {days.map((day) => {
                  const dayEvents = onDay(day);
                  const isSel = isSameDay(day, selected);
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      role="gridcell"
                      aria-selected={isSel}
                      aria-label={`${format(day, 'EEEE d MMMM')}, ${dayEvents.length} events`}
                      onClick={() => setSelected(day)}
                      className={cn(
                        'flex min-h-16 flex-col rounded-xl p-1.5 text-left transition-colors sm:min-h-24',
                        isSameMonth(day, month) ? 'bg-white/50 dark:bg-white/[0.03]' : 'opacity-40',
                        isSel ? 'ring-2 ring-indigo-500' : 'hover:bg-white/80 dark:hover:bg-white/[0.07]'
                      )}
                    >
                      <span
                        className={cn(
                          'grid size-6 place-items-center rounded-full text-xs font-semibold tabular',
                          isToday(day) ? 'bg-indigo-500 text-white' : 'text-slate-700 dark:text-slate-200'
                        )}
                      >
                        {format(day, 'd')}
                      </span>
                      {loading ? (
                        <Skeleton className="mt-1 h-2" />
                      ) : (
                        <>
                          {/* Dots on phones, labels on larger screens */}
                          <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden">
                            {dayEvents.slice(0, 4).map((e) => (
                              <span key={e.id} className={cn('size-1.5 rounded-full', KIND[e.kind].dot)} />
                            ))}
                          </div>
                          <div className="mt-1 hidden w-full space-y-0.5 sm:block">
                            {dayEvents.slice(0, 2).map((e) => (
                              <span key={e.id} className={cn('block truncate rounded px-1 py-0.5 text-[10px] font-medium', KIND[e.kind].chip)}>
                                {e.title}
                              </span>
                            ))}
                            {dayEvents.length > 2 && <span className="block px-1 text-[10px] text-slate-500">+{dayEvents.length - 2} more</span>}
                          </div>
                        </>
                      )}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </GlassCard>

          <GlassCard className="p-5">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">{format(selected, 'EEEE, d MMMM')}</h2>
            <p className="text-sm text-slate-500">{selectedEvents.length ? `${selectedEvents.length} event${selectedEvents.length > 1 ? 's' : ''}` : 'Nothing scheduled'}</p>
            <ul className="mt-4 space-y-2">
              {selectedEvents.map((e) => {
                const Icon = KIND[e.kind].icon;
                return (
                  <li key={e.id}>
                    <Link to={e.link} className="flex items-start gap-3 rounded-xl p-2 hover:bg-white/60 dark:hover:bg-white/5">
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', KIND[e.kind].chip)}>
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">{e.title}</span>
                        <span className="block truncate text-xs text-slate-500">
                          {KIND[e.kind].label} · {e.sub} · {format(e.date, 'h:mm a')}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </GlassCard>
        </div>
      )}
    </>
  );
}
