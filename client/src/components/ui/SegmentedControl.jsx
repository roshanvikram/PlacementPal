import { motion } from 'framer-motion';
import { cn } from '../../lib/cn.js';

// Pill toggle with a sliding highlight, e.g. Board | Table.
export function SegmentedControl({ options, value, onChange, label, id = 'seg' }) {
  return (
    <div role="radiogroup" aria-label={label} className="glass inline-flex !rounded-full p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors',
              active ? 'text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            )}
          >
            {active && (
              <motion.span
                layoutId={`${id}-pill`}
                className="absolute inset-0 rounded-full bg-slate-900 dark:bg-white/15"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.icon && <o.icon className="size-4" aria-hidden="true" />}
              {o.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
