import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

export function RowActions({ label, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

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

  const item = 'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm';
  return (
    <div className="relative" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <MoreHorizontal className="size-4" aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="glass-strong absolute right-0 z-20 mt-1 w-36 p-1">
          <button role="menuitem" type="button" className={`${item} text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10`} onClick={() => (setOpen(false), onEdit())}>
            <Pencil className="size-3.5" aria-hidden="true" /> Edit
          </button>
          <button role="menuitem" type="button" className={`${item} text-rose-600 hover:bg-rose-500/10 dark:text-rose-400`} onClick={() => (setOpen(false), onDelete())}>
            <Trash2 className="size-3.5" aria-hidden="true" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
