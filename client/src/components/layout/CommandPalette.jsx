import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Moon, Plus, Search } from 'lucide-react';
import { NAV_ITEMS } from './navItems.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useApplications } from '../../hooks/useApplications.js';
import { useTheme } from '../../hooks/useTheme.js';
import { useQuickAdd } from '../../context/QuickAddContext.jsx';
import { CompanyAvatar } from '../ui/CompanyAvatar.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import { Spinner } from '../ui/Spinner.jsx';
import { cn } from '../../lib/cn.js';

export function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();
  const { openQuickAdd } = useQuickAdd();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const q = useDebounce(query.trim(), 250);

  const { data, isFetching } = useApplications({ q, limit: 6 }, { enabled: open && q.length > 0 });

  const items = useMemo(() => {
    const commands = [
      { id: 'new', label: 'New application', icon: Plus, run: () => openQuickAdd() },
      ...NAV_ITEMS.map((n) => ({ id: n.to, label: `Go to ${n.label}`, icon: n.icon, run: () => navigate(n.to) })),
      { id: 'theme', label: 'Toggle theme', icon: Moon, run: toggleTheme },
    ].filter((c) => !query || c.label.toLowerCase().includes(query.toLowerCase()));

    const apps = q
      ? (data?.items ?? []).map((a) => ({
          id: a.id,
          app: a,
          run: () => navigate(`/applications/${a.id}`),
        }))
      : [];
    return [...apps, ...commands];
  }, [q, query, data, navigate, toggleTheme, openQuickAdd]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);

  useEffect(() => setActive(0), [items.length]);

  const select = (item) => {
    onClose();
    item?.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % Math.max(items.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + items.length) % Math.max(items.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      select(items[active]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-slate-900/25 backdrop-blur-sm dark:bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16 }}
            className="glass-strong relative w-full max-w-xl overflow-hidden"
          >
            <div className="flex items-center gap-3 border-b border-slate-900/5 px-4 dark:border-white/10">
              <Search className="size-4 text-slate-400" aria-hidden="true" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search applications or type a command…"
                aria-label="Search"
                aria-controls="palette-list"
                aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined}
                className="h-14 flex-1 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-0 dark:text-white"
              />
              {isFetching && <Spinner className="size-4 text-indigo-500" />}
            </div>
            <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {items.length === 0 && (
                <li className="px-3 py-8 text-center text-sm text-slate-500">No matches for “{query}”</li>
              )}
              {items.map((item, i) => (
                <li
                  key={item.id}
                  id={`palette-${item.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => select(item)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                    i === active ? 'bg-indigo-500/10 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  {item.app ? (
                    <>
                      <CompanyAvatar name={item.app.company} className="size-8 text-xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.app.company}</p>
                        <p className="truncate text-xs text-slate-500">{item.app.role}</p>
                      </div>
                      <StatusBadge status={item.app.status} />
                    </>
                  ) : (
                    <>
                      <item.icon className="size-4 text-slate-400" aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                    </>
                  )}
                  {i === active && <CornerDownLeft className="size-3.5 text-slate-400" aria-hidden="true" />}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
