import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellOff } from 'lucide-react';
import { useNotifications } from '../../hooks/useInsights.js';
import { NotificationItem } from '../notifications/NotificationItem.jsx';

export function NotificationBell() {
  const { data = [] } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const count = data.length;
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={count ? `Notifications, ${count} new` : 'Notifications'}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative grid size-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10"
      >
        <Bell className="size-[18px]" aria-hidden="true" />
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4 }}
            animate={{ scale: 1 }}
            className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] leading-4 font-bold text-white tabular"
          >
            {count > 9 ? '9+' : count}
          </motion.span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Notifications"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="glass-strong fixed inset-x-3 top-20 z-50 p-2 sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-96"
          >
            <div className="flex items-center justify-between px-2 pt-1 pb-2">
              <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">Notifications</p>
              <Link to="/notifications" onClick={() => setOpen(false)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                View all
              </Link>
            </div>
            {count === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-slate-500">
                <BellOff className="size-5" aria-hidden="true" /> You’re all caught up.
              </div>
            ) : (
              <ul className="max-h-[60vh] space-y-1 overflow-y-auto">
                {data.slice(0, 6).map((n) => (
                  <li key={n.id}>
                    <NotificationItem
                      item={n}
                      compact
                      onClick={() => {
                        setOpen(false);
                        navigate(n.link);
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
