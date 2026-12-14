import { forwardRef, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { STATUSES, STATUS_META, TYPES } from '../../lib/constants.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { Input, Select } from '../ui/Field.jsx';
import { Button } from '../ui/Button.jsx';
import { cn } from '../../lib/cn.js';

const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: 'deadline', label: 'Deadline (soonest)' },
  { value: '-ctc', label: 'CTC (highest)' },
  { value: 'company', label: 'Company A–Z' },
  { value: '-updatedAt', label: 'Recently updated' },
];

function StatusMultiSelect({ value, onChange }) {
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

  const toggle = (s) => onChange(value.includes(s) ? value.filter((v) => v !== s) : [...value, s]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-10 w-full items-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3.5 text-sm text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
      >
        {value.length === 0 ? 'All statuses' : value.length === 1 ? STATUS_META[value[0]].label : `${value.length} statuses`}
        <ChevronDown className="ml-auto size-4 text-slate-400" aria-hidden="true" />
      </button>
      {open && (
        <ul role="listbox" aria-multiselectable="true" aria-label="Status" className="glass-strong absolute z-30 mt-1 w-52 p-1">
          {STATUSES.map((s) => {
            const selected = value.includes(s);
            return (
              <li key={s}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => toggle(s)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <span className={cn('size-2 rounded-full', STATUS_META[s].dot)} aria-hidden="true" />
                  {STATUS_META[s].label}
                  {selected && <Check className="ml-auto size-4 text-indigo-500" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export const FiltersBar = forwardRef(function FiltersBar({ filters, setFilters, clearFilters, activeCount, showSort = true }, searchRef) {
  // Local text state so typing is instant; the URL (and API call) update 300ms later.
  const [text, setText] = useState(filters.q);
  const debounced = useDebounce(text, 300);

  useEffect(() => {
    if (debounced !== filters.q) setFilters({ q: debounced });
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the box in sync when the URL changes elsewhere (back button, clear filters).
  useEffect(() => setText(filters.q), [filters.q]);

  return (
    <div className="glass mb-5 grid grid-cols-2 gap-3 p-3 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] md:items-end">
      <Input
        ref={searchRef}
        aria-label="Search company or role"
        placeholder="Search company or role…  ( / )"
        value={text}
        onChange={(e) => setText(e.target.value)}
        leftIcon={<Search className="size-4" aria-hidden="true" />}
        className="col-span-2 md:col-span-1"
        type="search"
      />
      <StatusMultiSelect value={filters.status} onChange={(status) => setFilters({ status })} />
      <Select aria-label="Type" options={TYPES} placeholder="All types" value={filters.type} onChange={(e) => setFilters({ type: e.target.value })} />
      <div className="col-span-2 grid grid-cols-2 gap-2 md:col-span-1">
        <Input aria-label="Applied from" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilters({ from: e.target.value })} inputClassName="px-2 text-xs" />
        <Input aria-label="Applied to" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilters({ to: e.target.value })} inputClassName="px-2 text-xs" />
      </div>
      {showSort ? (
        <Select aria-label="Sort" options={SORT_OPTIONS} value={filters.sort} onChange={(e) => setFilters({ sort: e.target.value })} />
      ) : (
        <span className="hidden md:block" />
      )}
      <Button variant="ghost" onClick={clearFilters} disabled={!activeCount} className={cn(!activeCount && 'invisible')}>
        <X className="size-4" aria-hidden="true" /> Clear
      </Button>
    </div>
  );
});
