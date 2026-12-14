import { cn } from '../../lib/cn.js';

const tone = (v) => (v >= 70 ? 'text-emerald-500' : v >= 45 ? 'text-amber-500' : 'text-rose-500');

/** Circular score (0–100) used for the ML match score. */
export function MatchRing({ value, size = 48, label = 'match', className }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn('relative grid shrink-0 place-items-center', className)} style={{ width: size, height: size }} role="img" aria-label={`${value}% ${label}`}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
        <circle cx="20" cy="20" r={r} fill="none" strokeWidth="4" className="stroke-slate-900/10 dark:stroke-white/10" />
        <circle cx="20" cy="20" r={r} fill="none" strokeWidth="4" strokeLinecap="round" stroke="currentColor" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} className={cn('transition-[stroke-dashoffset] duration-700', tone(value))} />
      </svg>
      <span className="text-[13px] font-semibold text-slate-900 tabular-nums dark:text-white">{value}</span>
    </div>
  );
}

export function ChanceBar({ value }) {
  return (
    <div className="flex items-center gap-2" title="Estimated chance of reaching the interview stage">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
        <div className={cn('h-full rounded-full', value >= 60 ? 'bg-emerald-500' : value >= 35 ? 'bg-amber-500' : 'bg-rose-500')} style={{ width: `${value}%` }} />
      </div>
      <span className="w-9 text-right text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">{value}%</span>
    </div>
  );
}
