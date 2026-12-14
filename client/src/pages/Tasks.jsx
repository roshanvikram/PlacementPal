import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { isToday, isPast, startOfDay } from 'date-fns';
import { CalendarClock, Check, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';
import { useResource } from '../hooks/useResource.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { EntityFormModal } from '../components/ui/EntityFormModal.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { taskSchema, toBody } from '../lib/resourceSchemas.js';
import { PRIORITIES, PRIORITY_META } from '../lib/constants.js';
import { formatDate, toDateInput } from '../lib/format.js';
import { cn } from '../lib/cn.js';

const FIELDS = [
  { name: 'title', label: 'Task', required: true, placeholder: 'Revise OS scheduling for Google', wide: true },
  { name: 'dueDate', label: 'Due date', type: 'date' },
  { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES },
  { name: 'application', type: 'application', wide: true },
  { name: 'notes', label: 'Notes', type: 'textarea', wide: true },
];
const EMPTY = { title: '', dueDate: '', priority: 'Medium', application: '', notes: '' };

function groupOf(task) {
  if (task.done) return 'Completed';
  if (!task.dueDate) return 'No due date';
  const d = new Date(task.dueDate);
  if (isToday(d)) return 'Today';
  if (isPast(startOfDay(d)) || d < startOfDay(new Date())) return 'Overdue';
  return 'Upcoming';
}
const ORDER = ['Overdue', 'Today', 'Upcoming', 'No due date', 'Completed'];

function TaskRow({ task, onToggle, onEdit, onDelete }) {
  const overdue = groupOf(task) === 'Overdue';
  return (
    <motion.li layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="group flex items-start gap-3 rounded-xl px-2 py-2.5 hover:bg-white/60 dark:hover:bg-white/5">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={`Mark "${task.title}" as ${task.done ? 'not done' : 'done'}`}
        onClick={() => onToggle(task)}
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition-colors',
          task.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 hover:border-indigo-400 dark:border-white/20'
        )}
      >
        {task.done && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm font-medium', task.done ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white')}>{task.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          {task.dueDate && (
            <span className={cn('flex items-center gap-1', overdue && 'font-medium text-rose-600 dark:text-rose-400')}>
              <CalendarClock className="size-3.5" aria-hidden="true" /> {formatDate(task.dueDate, 'd MMM')}
            </span>
          )}
          <span className={PRIORITY_META[task.priority]}>● {task.priority}</span>
          {task.application && (
            <Link to={`/applications/${task.application.id}`} className="hover:underline">
              <Badge>{task.application.company}</Badge>
            </Link>
          )}
        </div>
        {task.notes && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{task.notes}</p>}
      </div>
      <div className="flex opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <Button variant="ghost" size="icon-sm" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>
          <Pencil className="size-3.5" aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>
          <Trash2 className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </motion.li>
  );
}

export default function Tasks() {
  const [filter, setFilter] = useState('open');
  const [quick, setQuick] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | task
  const { list, create, update, patchOptimistic, remove } = useResource('tasks');

  const tasks = list.data ?? [];
  const visible = tasks.filter((t) => (filter === 'open' ? !t.done : filter === 'done' ? t.done : true));
  const groups = useMemo(() => {
    const g = {};
    for (const t of visible) (g[groupOf(t)] ??= []).push(t);
    return ORDER.filter((k) => g[k]).map((k) => [k, g[k]]);
  }, [visible]);
  const doneCount = tasks.filter((t) => t.done).length;

  const quickAdd = async (e) => {
    e.preventDefault();
    if (!quick.trim()) return;
    await create.mutateAsync({ title: quick.trim() });
    setQuick('');
    toast.success('Task added');
  };

  const save = async (values) => {
    const body = toBody(values, { dates: ['dueDate'], nullable: ['application'] });
    if (editing === 'new') await create.mutateAsync(body);
    else await update.mutateAsync({ id: editing.id, body });
    toast.success(editing === 'new' ? 'Task added' : 'Task updated');
    setEditing(null);
  };

  const toggle = (task) =>
    patchOptimistic.mutate(
      { id: task.id, body: { done: !task.done } },
      { onSuccess: () => !task.done && toast.success('Nice — task completed'), onError: (err) => toast.error(err.message) }
    );

  const del = (task) =>
    remove.mutate(task.id, {
      onSuccess: () =>
        toast(`Deleted "${task.title}"`, {
          action: {
            label: 'Undo',
            onClick: () =>
              create.mutate({ title: task.title, notes: task.notes, priority: task.priority, done: task.done, dueDate: task.dueDate, application: task.application?.id ?? null }),
          },
        }),
    });

  return (
    <>
      <PageHeader
        title="Tasks"
        description={tasks.length ? `${doneCount} of ${tasks.length} done` : 'Your prep to-do list'}
        actions={
          <>
            <SegmentedControl
              id="task-filter"
              label="Show"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'open', label: 'Open' },
                { value: 'done', label: 'Done' },
                { value: 'all', label: 'All' },
              ]}
            />
            <Button onClick={() => setEditing('new')}>
              <Plus className="size-4" aria-hidden="true" /> New task
            </Button>
          </>
        }
      />

      {tasks.length > 0 && (
        <div className="glass mb-5 h-2 overflow-hidden !rounded-full p-0" aria-hidden="true">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-indigo-500" animate={{ width: `${(doneCount / tasks.length) * 100}%` }} />
        </div>
      )}

      <form onSubmit={quickAdd} className="glass mb-5 flex items-center gap-2 p-2">
        <Plus className="ml-2 size-4 text-slate-400" aria-hidden="true" />
        <input
          value={quick}
          onChange={(e) => setQuick(e.target.value)}
          placeholder="Quick add a task and press Enter…"
          aria-label="Quick add task"
          maxLength={200}
          className="h-10 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-0 dark:text-white"
        />
        <Button type="submit" size="sm" loading={create.isPending} disabled={!quick.trim()}>
          Add
        </Button>
      </form>

      <QueryState
        query={list}
        isEmpty={visible.length === 0}
        empty={{
          icon: ListChecks,
          title: filter === 'done' ? 'Nothing completed yet' : 'No open tasks',
          description: 'Add prep tasks like “Revise DBMS normalisation” or “Email the Atlassian recruiter”.',
        }}
      >
        <div className="grid gap-5 lg:grid-cols-2">
          {groups.map(([name, items]) => (
            <GlassCard key={name} className="p-4">
              <h2 className={cn('mb-2 flex items-center gap-2 px-2 text-sm font-semibold', name === 'Overdue' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200')}>
                {name} <span className="text-xs font-normal text-slate-400">{items.length}</span>
              </h2>
              <ul>
                <AnimatePresence initial={false}>
                  {items.map((t) => (
                    <TaskRow key={t.id} task={t} onToggle={toggle} onEdit={setEditing} onDelete={del} />
                  ))}
                </AnimatePresence>
              </ul>
            </GlassCard>
          ))}
        </div>
      </QueryState>

      <EntityFormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'New task' : 'Edit task'}
        fields={FIELDS}
        schema={taskSchema}
        loading={create.isPending || update.isPending}
        defaultValues={
          editing && editing !== 'new'
            ? { title: editing.title, dueDate: toDateInput(editing.dueDate), priority: editing.priority, application: editing.application?.id ?? '', notes: editing.notes ?? '' }
            : EMPTY
        }
        onSubmit={save}
      />
    </>
  );
}
