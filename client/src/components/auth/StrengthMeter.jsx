import { passwordStrength } from '../../lib/schemas.js';
import { cn } from '../../lib/cn.js';

const LEVELS = [
  { label: 'Too weak', color: 'bg-rose-500' },
  { label: 'Weak', color: 'bg-rose-500' },
  { label: 'Fair', color: 'bg-amber-500' },
  { label: 'Good', color: 'bg-sky-500' },
  { label: 'Strong', color: 'bg-emerald-500' },
];

export function StrengthMeter({ password }) {
  if (!password) return null;
  const score = passwordStrength(password);
  const level = LEVELS[score];
  return (
    <div className="-mt-1" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors', i <= score ? level.color : 'bg-slate-200 dark:bg-white/10')} />
        ))}
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Password strength: <span className="font-medium text-slate-700 dark:text-slate-200">{level.label}</span>
      </p>
    </div>
  );
}
