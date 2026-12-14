import { AlertTriangle, RotateCw } from 'lucide-react';
import { cn } from '../../lib/cn.js';
import { Button } from './Button.jsx';

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-10 text-center', className)}>
      {Icon && (
        <div className="relative mb-4">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-400/40 to-pink-400/40 blur-xl" aria-hidden="true" />
          <div className="glass relative grid size-14 place-items-center !rounded-2xl text-indigo-500 dark:text-indigo-300">
            <Icon className="size-6" aria-hidden="true" />
          </div>
        </div>
      )}
      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, className }) {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center px-6 py-8 text-center', className)}>
      <div className="mb-3 grid size-11 place-items-center rounded-xl bg-rose-500/10 text-rose-500">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </div>
      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Couldn’t load this section</p>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{error?.message ?? 'Unknown error'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => onRetry()}>
          <RotateCw className="size-3.5" aria-hidden="true" /> Try again
        </Button>
      )}
    </div>
  );
}
