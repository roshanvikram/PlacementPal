import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { toast } from 'sonner';
import { STATUSES, STATUS_META } from '../../lib/constants.js';
import { useUpdateStatus } from '../../hooks/useApplications.js';
import { KanbanColumn } from './KanbanColumn.jsx';
import { ApplicationCard } from './ApplicationCard.jsx';

function DraggableCard({ app }) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: app.id, data: { app } });
  return (
    <ApplicationCard
      ref={setNodeRef}
      app={app}
      dragging={isDragging}
      onClick={() => navigate(`/applications/${app.id}`)}
      onKeyDown={(e) => {
        // dnd-kit uses Space to pick up; Enter opens the detail page.
        if (e.key === 'Enter') navigate(`/applications/${app.id}`);
        else listeners?.onKeyDown?.(e);
      }}
      onPointerDown={listeners?.onPointerDown}
      aria-roledescription="draggable application"
      aria-label={`${app.company}, ${app.role}. Press space to move, enter to open.`}
      {...attributes}
    />
  );
}

export function KanbanBoard({ applications, visibleStatuses = STATUSES }) {
  const updateStatus = useUpdateStatus();
  const [activeApp, setActiveApp] = useState(null);

  // A 6px move is required before a drag starts, so a normal click still opens the card.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const byStatus = useMemo(() => {
    const groups = Object.fromEntries(STATUSES.map((s) => [s, []]));
    applications.forEach((a) => groups[a.status]?.push(a));
    return groups;
  }, [applications]);

  const handleDragEnd = ({ active, over }) => {
    setActiveApp(null);
    const app = active.data.current?.app;
    if (!over || !app || over.id === app.status) return;
    const status = over.id;

    updateStatus.mutate(
      { id: app.id, status },
      {
        onSuccess: () => toast.success(`${app.company} → ${STATUS_META[status].label}`),
        onError: (err) => toast.error(`Couldn't move ${app.company}: ${err.message}`),
      }
    );
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active }) => setActiveApp(active.data.current?.app ?? null)}
      onDragCancel={() => setActiveApp(null)}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => `Picked up ${active.data.current?.app.company}.`,
          onDragOver: ({ over }) => (over ? `Over ${STATUS_META[over.id]?.label}.` : 'Not over a column.'),
          onDragEnd: ({ active, over }) =>
            over ? `Moved ${active.data.current?.app.company} to ${STATUS_META[over.id]?.label}.` : 'Move cancelled.',
          onDragCancel: () => 'Move cancelled.',
        },
      }}
    >
      <div className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-4 sm:-mx-4 sm:px-4">
        {visibleStatuses.map((status) => (
          <KanbanColumn key={status} status={status} count={byStatus[status].length}>
            {byStatus[status].map((app) => (
              <DraggableCard key={app.id} app={app} />
            ))}
            {byStatus[status].length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-300/70 px-3 py-6 text-center text-xs text-slate-400 dark:border-white/10">
                Drop here
              </p>
            )}
          </KanbanColumn>
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: 'ease-out' }}>
        {activeApp && <ApplicationCard app={activeApp} overlay />}
      </DragOverlay>
    </DndContext>
  );
}
