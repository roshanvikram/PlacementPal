import { cn } from '../../lib/cn.js';

export function GlassCard({ as: Tag = 'div', strong = false, hover = false, className, children, ...props }) {
  return (
    <Tag className={cn(strong ? 'glass-strong' : 'glass', hover && 'glass-hover', className)} {...props}>
      {children}
    </Tag>
  );
}

export function CardHeader({ title, description, action, className }) {
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-3', className)}>
      <div>
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}
