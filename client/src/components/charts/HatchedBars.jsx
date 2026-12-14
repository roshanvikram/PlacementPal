import { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/cn.js';

/**
 * Column chart with diagonal-hatched bars; the highlighted (or hovered) bar is solid.
 * Plain divs + CSS gradients, animated with framer-motion.
 * data: [{ label, value, sublabel? }]
 */
export function HatchedBars({ data, highlight, height = 220, color = '#4f46e5', showValues = true, formatValue = (v) => v, ariaLabel }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.map((d) => d.value), 1);
  // Default highlight: the last bar if it has data, otherwise the tallest one.
  const fallback = data.at(-1)?.value > 0 ? data.length - 1 : data.findIndex((d) => d.value === max);
  const active = hover ?? highlight ?? fallback;

  // CSS stripes stay crisp at any bar size (an SVG pattern would stretch).
  const hatch = `repeating-linear-gradient(135deg, ${color}bf 0 2px, ${color}14 2px 7px)`;
  const solid = `linear-gradient(180deg, ${color}, ${color}bf)`;

  return (
    <div role="img" aria-label={ariaLabel} className="w-full">
      <div className="grid items-end gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {data.map((d, i) => {
          const h = Math.max((d.value / max) * height, d.value > 0 ? 6 : 2);
          const isActive = i === active;
          return (
            <div
              key={d.label}
              className="flex flex-col items-stretch"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              {showValues && (
                <div className="mb-2 min-h-10">
                  {d.sublabel && <p className="truncate text-[11px] text-slate-400">{d.sublabel}</p>}
                  <p className={cn('font-display text-lg font-bold tabular transition-colors sm:text-xl', isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500')}>
                    {formatValue(d.value)}
                  </p>
                </div>
              )}
              <div className="relative" style={{ height }}>
                {/* small cap marker above each bar, like a "target" tick */}
                <motion.div
                  className="absolute inset-x-[30%] h-[3px] rounded-full"
                  style={{ background: color, opacity: isActive ? 1 : 0.45 }}
                  initial={{ bottom: 0 }}
                  animate={{ bottom: h + 6 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.05 }}
                />
                <motion.div
                  className="absolute inset-x-0 bottom-0 rounded-t-md"
                  style={{ background: isActive ? solid : hatch, boxShadow: isActive ? `0 10px 30px -10px ${color}` : undefined }}
                  initial={{ height: 0 }}
                  animate={{ height: h }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: i * 0.05 }}
                />
              </div>
              <p className={cn('mt-2 truncate text-center text-xs', isActive ? 'font-semibold text-slate-700 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400')}>{d.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
