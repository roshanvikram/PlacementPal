import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Briefcase, CalendarDays, LayoutDashboard, Menu, Plus } from 'lucide-react';
import { NAV_SECTIONS } from './navItems.js';
import { cn } from '../../lib/cn.js';
import { useQuickAdd } from '../../context/QuickAddContext.jsx';
import { Modal } from '../ui/Modal.jsx';

const PRIMARY = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/applications', label: 'Pipeline', icon: Briefcase },
  null, // the + button sits here
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
];

export function MobileTabBar() {
  const { openQuickAdd } = useQuickAdd();
  const [moreOpen, setMoreOpen] = useState(false);
  const tab = 'flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-medium';

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="glass-strong fixed inset-x-3 bottom-3 z-40 flex items-center px-2 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden"
      >
        {PRIMARY.map((item) =>
          item ? (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cn(tab, isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400')}
            >
              <item.icon className="size-5" aria-hidden="true" />
              {item.label}
            </NavLink>
          ) : (
            <button
              key="add"
              type="button"
              onClick={() => openQuickAdd()}
              aria-label="Add application"
              className="mx-1 -mt-6 grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-indigo-500 to-violet-600 text-white shadow-[0_8px_24px_-6px_rgba(99,102,241,0.8)] active:scale-95"
            >
              <Plus className="size-5" aria-hidden="true" />
            </button>
          )
        )}
        <button type="button" onClick={() => setMoreOpen(true)} className={cn(tab, 'text-slate-500 dark:text-slate-400')} aria-label="More pages">
          <Menu className="size-5" aria-hidden="true" />
          More
        </button>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="All pages" size="sm">
        <div className="space-y-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{section.title}</p>
              <div className="grid grid-cols-2 gap-2">
                {section.items.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium',
                        isActive ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300' : 'bg-white/60 text-slate-700 dark:bg-white/5 dark:text-slate-200'
                      )
                    }
                  >
                    <Icon className="size-4" aria-hidden="true" /> {label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}
