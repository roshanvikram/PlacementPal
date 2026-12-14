import { motion } from 'framer-motion';

/** Labelled horizontal progress bars, e.g. applications by source. */
export function BreakdownBars({ data, colors }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <ul className="space-y-4">
      {data.map((d, i) => {
        const pct = Math.round((d.value / total) * 100);
        return (
          <li key={d.label}>
            <div className="mb-1.5 flex items-baseline justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-300">{d.label}</span>
              <span className="font-semibold text-slate-900 tabular dark:text-white">
                {d.value} <span className="text-xs font-normal text-slate-400">· {pct}%</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-900/5 dark:bg-white/10">
              <motion.div
                className="h-full rounded-full"
                style={{ background: colors[i % colors.length] }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.06 }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
