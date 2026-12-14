import { gradientFor, initials } from '../../lib/format.js';
import { cn } from '../../lib/cn.js';

export function CompanyAvatar({ name, className }) {
  return (
    <div
      aria-hidden="true"
      className={cn('grid size-9 shrink-0 place-items-center rounded-xl text-sm font-semibold text-white shadow-inner', className)}
      style={{ backgroundImage: gradientFor(name) }}
    >
      {initials(name) || '?'}
    </div>
  );
}
