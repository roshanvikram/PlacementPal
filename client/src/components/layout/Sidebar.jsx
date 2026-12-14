import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronsLeft, ChevronsRight, Plus } from 'lucide-react';
import { NAV_SECTIONS } from './navItems.js';
import { Logo } from './Logo.jsx';
import { cn } from '../../lib/cn.js';
import { useQuickAdd } from '../../context/QuickAddContext.jsx';
import { useNavBadges } from '../../hooks/useNavBadges.js';

export function Sidebar({ collapsed, onToggle }) {
  const { openQuickAdd } = useQuickAdd();
  const badges = useNavBadges();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 248 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="glass-strong sticky top-4 m-4 mr-0 hidden h-[calc(100dvh-2rem)] shrink-0 flex-col overflow-hidden p-3 md:flex"
      aria-label="Main navigation"
    >
      <NavLink to="/dashboard" end className={cn('flex h-10 items-center px-1.5', collapsed && 'justify-center px-0')} aria-label="PlacementPal dashboard">
        <Logo showText={!collapsed} />
      </NavLink>

      <button
        type="button"
        onClick={() => openQuickAdd()}
        className={cn(
          'mt-4 flex h-10 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-3 text-sm font-medium text-white shadow-[0_6px_20px_-6px_rgba(99,102,241,0.7)] transition active:scale-[0.98]',
          collapsed && 'justify-center px-0'
        )}
        aria-label="Add application"
        title="Add application (N)"
      >
        <Plus className="size-4 shrink-0" aria-hidden="true" />
        {!collapsed && (
          <>
            <span>New application</span>
            <kbd className="ml-auto rounded-md bg-white/20 px-1.5 text-[11px] font-medium">N</kbd>
          </>
        )}
      </button>

      <nav className="-mx-1 mt-3 flex-1 overflow-x-hidden overflow-y-auto px-1 pb-2">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="mt-3 first:mt-1">
            {collapsed ? (
              <div className="mx-auto mb-1.5 h-px w-6 bg-slate-900/10 dark:bg-white/10" aria-hidden="true" />
            ) : (
              <p className="mb-1 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">{section.title}</p>
            )}
            <div className="flex flex-col gap-0.5">
              {section.items.map(({ to, label, icon: Icon, badge }) => {
                const count = badge ? badges[badge] : 0;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    title={collapsed ? label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex h-9 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                        collapsed && 'justify-center px-0',
                        isActive
                          ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                          : 'text-slate-500 hover:bg-white/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span layoutId="nav-active" className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-indigo-500" />
                        )}
                        <Icon className={cn('size-[18px] shrink-0', isActive && 'text-indigo-500 dark:text-indigo-300')} aria-hidden="true" />
                        {collapsed ? <span className="sr-only">{label}</span> : <span className="truncate">{label}</span>}
                        {count > 0 &&
                          (collapsed ? (
                            <span className="absolute top-1.5 right-3 size-2 rounded-full bg-rose-500" aria-label={`${count} new`} />
                          ) : (
                            <span className="ml-auto rounded-full bg-indigo-500/12 px-1.5 text-[11px] font-semibold text-indigo-600 tabular dark:text-indigo-300">
                              {count}
                            </span>
                          ))}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'flex h-9 shrink-0 items-center gap-2 rounded-xl px-3 text-sm text-slate-500 hover:bg-white/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white',
          collapsed && 'justify-center px-0'
        )}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
      >
        {collapsed ? <ChevronsRight className="size-4" aria-hidden="true" /> : <ChevronsLeft className="size-4" aria-hidden="true" />}
        {!collapsed && <span>Collapse</span>}
      </button>
    </motion.aside>
  );
}
