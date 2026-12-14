import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { NAV_ITEMS } from './navItems.js';
import { cn } from '../../lib/cn.js';
import { useQuickAdd } from '../../context/QuickAddContext.jsx';

export function MobileTabBar() {
  const { openQuickAdd } = useQuickAdd();
  const [first, second, ...rest] = NAV_ITEMS;

  const item = ({ to, label, icon: Icon, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium',
          isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'
        )
      }
    >
      <Icon className="size-5" aria-hidden="true" />
      {label}
    </NavLink>
  );

  return (
    <nav
      aria-label="Main navigation"
      className="glass-strong fixed inset-x-3 bottom-3 z-40 flex items-center px-2 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden"
    >
      {item(first)}
      {item(second)}
      <button
        type="button"
        onClick={() => openQuickAdd()}
        aria-label="Add application"
        className="mx-1 -mt-6 grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-indigo-500 to-violet-600 text-white shadow-[0_8px_24px_-6px_rgba(99,102,241,0.8)] active:scale-95"
      >
        <Plus className="size-5" aria-hidden="true" />
      </button>
      {rest.map(item)}
    </nav>
  );
}
