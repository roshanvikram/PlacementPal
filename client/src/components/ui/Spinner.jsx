import { cn } from '../../lib/cn.js';

export function Spinner({ className, label = 'Loading' }) {
  return (
    <span role="status" aria-label={label} className={cn('inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent', className)} />
  );
}

export function FullPageSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center text-indigo-500">
      <Spinner className="size-8" />
    </div>
  );
}
