import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';
import { DotMatrix } from '../charts/DotMatrix.jsx';
import { useCountUp } from '../../hooks/useCountUp.js';
import { cn } from '../../lib/cn.js';

export function StatCard({ label, value = 0, suffix = '', decimals = 0, icon: Icon, tint, caption, trend, trendColor, loading }) {
  const display = useCountUp(value, { decimals });

  return (
    <GlassCard as={motion.div} hover variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }} className="relative overflow-hidden p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <span className={cn('grid size-9 place-items-center rounded-xl', tint)}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      {loading ? (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-3 w-32" />
        </div>
      ) : (
        <>
          <p aria-label={`${label}: ${value}${suffix}`} className="mt-2 font-display text-[2rem] leading-tight font-bold tracking-tight text-slate-900 tabular dark:text-white">
            <span aria-hidden="true">{display}</span>
            {suffix && <span aria-hidden="true" className="ml-0.5 text-xl text-slate-400">{suffix}</span>}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{caption}</p>
        </>
      )}
      {!loading && trend && (
        <DotMatrix data={trend} rows={5} color={trendColor} className="pointer-events-none absolute right-4 bottom-4 text-slate-400" />
      )}
    </GlassCard>
  );
}
