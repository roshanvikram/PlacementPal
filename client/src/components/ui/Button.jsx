import { forwardRef } from 'react';
import { cn } from '../../lib/cn.js';
import { Spinner } from './Spinner.jsx';

const variants = {
  primary:
    'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-[0_6px_20px_-6px_rgba(99,102,241,0.7)] hover:from-indigo-500 hover:to-violet-600 border border-indigo-400/40',
  secondary:
    'glass !rounded-xl text-slate-800 hover:bg-white/80 dark:text-slate-100 dark:hover:bg-white/10',
  ghost: 'text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10',
  danger:
    'bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-[0_6px_20px_-6px_rgba(244,63,94,0.6)] border border-rose-400/40',
};

const sizes = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-base gap-2',
  icon: 'size-10 justify-center',
  'icon-sm': 'size-8 justify-center',
};

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, disabled, className, children, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center rounded-xl font-medium whitespace-nowrap transition-[transform,background-color,box-shadow,opacity] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Spinner className="size-4" label="Working" />}
      {children}
    </button>
  );
});
