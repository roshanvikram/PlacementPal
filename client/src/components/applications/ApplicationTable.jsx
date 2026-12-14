import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react';
import { CompanyAvatar } from '../ui/CompanyAvatar.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { RowActions } from './RowActions.jsx';
import { formatCTC, formatDate } from '../../lib/format.js';
import { cn } from '../../lib/cn.js';

const COLUMNS = [
  { key: 'company', label: 'Company', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'type', label: 'Type' },
  { key: 'ctc', label: 'CTC / Stipend', sortable: true, className: 'text-right' },
  { key: 'appliedOn', label: 'Applied', sortable: true },
  { key: 'deadline', label: 'Deadline', sortable: true },
];

function SortHeader({ col, sort, onSort }) {
  const field = sort.replace(/^-/, '');
  const desc = sort.startsWith('-');
  const active = field === col.key;
  if (!col.sortable) return <span>{col.label}</span>;

  const Icon = active ? (desc ? ArrowDown : ArrowUp) : ChevronsUpDown;
  return (
    <button
      type="button"
      onClick={() => onSort(active && !desc ? `-${col.key}` : col.key)}
      className={cn('inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white', active && 'text-slate-900 dark:text-white')}
    >
      {col.label}
      <Icon className="size-3.5" aria-hidden="true" />
    </button>
  );
}

export function ApplicationTable({ items, meta, sort, onSort, onPage, onEdit, onDelete }) {
  const navigate = useNavigate();
  const ariaSort = (key) => {
    if (sort.replace(/^-/, '') !== key) return undefined;
    return sort.startsWith('-') ? 'descending' : 'ascending';
  };

  return (
    <div className="glass overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-slate-900/5 text-left text-xs font-medium tracking-wide text-slate-500 uppercase dark:border-white/10 dark:text-slate-400">
              {COLUMNS.map((col) => (
                <th key={col.key} scope="col" aria-sort={ariaSort(col.key)} className={cn('px-4 py-3 font-medium', col.className)}>
                  <SortHeader col={col} sort={sort} onSort={onSort} />
                </th>
              ))}
              <th scope="col" className="w-12 px-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((app) => (
              <tr
                key={app.id}
                onClick={() => navigate(`/applications/${app.id}`)}
                className="cursor-pointer border-b border-slate-900/5 transition-colors last:border-0 hover:bg-white/50 dark:border-white/5 dark:hover:bg-white/[0.04]"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <CompanyAvatar name={app.company} className="size-8 text-xs" />
                    <div className="min-w-0">
                      <a
                        href={`/applications/${app.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          navigate(`/applications/${app.id}`);
                        }}
                        className="block truncate font-medium text-slate-900 hover:underline dark:text-white"
                      >
                        {app.company}
                      </a>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{app.role}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{app.type}</td>
                <td className="px-4 py-3 text-right text-slate-700 tabular dark:text-slate-200">{formatCTC(app.ctc, app.compensationUnit)}</td>
                <td className="px-4 py-3 text-slate-600 tabular dark:text-slate-300">{formatDate(app.appliedOn, 'd MMM yy')}</td>
                <td className="px-4 py-3 text-slate-600 tabular dark:text-slate-300">{formatDate(app.deadline, 'd MMM yy')}</td>
                <td className="px-2 py-3">
                  <RowActions label={app.company} onEdit={() => onEdit(app)} onDelete={() => onDelete(app)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-900/5 px-4 py-3 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
        <span className="tabular">
          {meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
        </span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} aria-label="Previous page">
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <span className="px-2 tabular">
            Page {meta.page} / {meta.totalPages}
          </span>
          <Button variant="ghost" size="icon-sm" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)} aria-label="Next page">
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
