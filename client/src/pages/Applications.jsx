import { useEffect, useRef, useState } from 'react';
import { Briefcase, Columns3, Download, Plus, SearchX, Table2 } from 'lucide-react';
import { BulkBar } from '../components/applications/BulkBar.jsx';
import { extraApi } from '../api/resources.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Button } from '../components/ui/Button.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/EmptyState.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { FiltersBar } from '../components/applications/FiltersBar.jsx';
import { KanbanBoard } from '../components/applications/KanbanBoard.jsx';
import { ApplicationTable } from '../components/applications/ApplicationTable.jsx';
import { ApplicationFormModal } from '../components/applications/ApplicationFormModal.jsx';
import { useApplications } from '../hooks/useApplications.js';
import { useApplicationFilters } from '../hooks/useApplicationFilters.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useHotkeys } from '../hooks/useHotkeys.js';
import { useDeleteWithUndo } from '../hooks/useDeleteWithUndo.js';
import { useQuickAdd } from '../context/QuickAddContext.jsx';
import { STATUSES } from '../lib/constants.js';

const KANBAN_LIMIT = 200; // the board shows everything at once (server max)
const PAGE_SIZE = 15;

function BoardSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden" role="status" aria-label="Loading applications">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="w-[280px] shrink-0 space-y-2.5 rounded-2xl bg-white/30 p-2.5 dark:bg-white/[0.03]">
          <Skeleton className="h-5 w-24" />
          {Array.from({ length: 3 - (i % 2) }, (_, j) => (
            <Skeleton key={j} className="h-28 rounded-2xl" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Applications() {
  const [view, setView] = useLocalStorage('pp-view', 'board');
  const { filters, setFilters, clearFilters, activeCount, apiParams } = useApplicationFilters();
  const { openQuickAdd } = useQuickAdd();
  const searchRef = useRef(null);
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const deleteWithUndo = useDeleteWithUndo();
  const [selected, setSelected] = useState(() => new Set());
  const select = (ids, on) =>
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
      return next;
    });

  const isBoard = view === 'board';
  const params = isBoard
    ? { ...apiParams, page: 1, limit: KANBAN_LIMIT }
    : { ...apiParams, page: filters.page, limit: PAGE_SIZE };
  const query = useApplications(params);

  useHotkeys({ '/': () => searchRef.current?.focus() });

  // After deleting the last row of the last page, step back to a page that exists.
  const totalPages = query.data?.meta.totalPages;
  useEffect(() => {
    if (!isBoard && totalPages && filters.page > totalPages) setFilters({ page: totalPages });
  }, [isBoard, totalPages, filters.page, setFilters]);

  const items = query.data?.items ?? [];
  const hasNoApplicationsAtAll = query.isSuccess && items.length === 0 && activeCount === 0;
  const visibleStatuses = filters.status.length ? STATUSES.filter((s) => filters.status.includes(s)) : STATUSES;

  let content;
  if (query.isPending) {
    content = isBoard ? <BoardSkeleton /> : <Skeleton className="h-96 rounded-2xl" />;
  } else if (query.isError) {
    content = (
      <GlassCard>
        <ErrorState error={query.error} onRetry={query.refetch} />
      </GlassCard>
    );
  } else if (hasNoApplicationsAtAll) {
    content = (
      <GlassCard>
        <EmptyState
          icon={Briefcase}
          title="No applications yet — add your first one"
          description="Track the company, role, deadline and every interview round in one place."
          action={
            <Button onClick={() => openQuickAdd()}>
              <Plus className="size-4" aria-hidden="true" /> Add application
            </Button>
          }
        />
      </GlassCard>
    );
  } else if (items.length === 0) {
    content = (
      <GlassCard>
        <EmptyState
          icon={SearchX}
          title="No matches"
          description="No applications match these filters."
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      </GlassCard>
    );
  } else if (isBoard) {
    content = <KanbanBoard applications={items} visibleStatuses={visibleStatuses} />;
  } else {
    content = (
      <ApplicationTable
        items={items}
        meta={query.data.meta}
        sort={filters.sort}
        onSort={(sort) => setFilters({ sort })}
        onPage={(page) => setFilters({ page })}
        onEdit={setEditing}
        onDelete={setConfirming}
        selected={selected}
        onSelect={select}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Applications"
        description={query.data ? `${query.data.meta.total} tracked · drag cards to update status` : 'Your placement pipeline'}
        actions={
          <>
            <SegmentedControl
              label="View"
              id="view"
              value={view}
              onChange={setView}
              options={[
                { value: 'board', label: 'Board', icon: Columns3 },
                { value: 'table', label: 'Table', icon: Table2 },
              ]}
            />
            <a
              href={extraApi.exportUrl()}
              download
              className="glass inline-flex h-10 items-center gap-2 !rounded-xl px-3 text-sm font-medium text-slate-700 hover:bg-white/80 dark:text-slate-200"
              title="Export all applications as CSV"
            >
              <Download className="size-4" aria-hidden="true" /> <span className="hidden sm:inline">Export</span>
            </a>
            <Button onClick={() => openQuickAdd()} title="New application (N)">
              <Plus className="size-4" aria-hidden="true" /> Add application
            </Button>
          </>
        }
      />
      <FiltersBar
        ref={searchRef}
        filters={filters}
        setFilters={setFilters}
        clearFilters={clearFilters}
        activeCount={activeCount}
      />
      <div className={query.isFetching && !query.isPending ? 'opacity-70 transition-opacity' : 'transition-opacity'}>{content}</div>

      {!isBoard && <BulkBar ids={[...selected]} onDone={() => setSelected(new Set())} />}
      <ApplicationFormModal open={Boolean(editing)} onClose={() => setEditing(null)} application={editing} />
      <ConfirmDialog
        open={Boolean(confirming)}
        onClose={() => setConfirming(null)}
        title={`Delete ${confirming?.company}?`}
        description="This removes the application and all of its interview rounds. You'll have 5 seconds to undo."
        onConfirm={() => {
          deleteWithUndo(confirming);
          setConfirming(null);
        }}
      />
    </>
  );
}
