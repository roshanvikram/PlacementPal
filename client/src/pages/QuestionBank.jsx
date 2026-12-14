import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { BookOpenCheck, ChevronDown, ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useResource } from '../hooks/useResource.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Input, Select } from '../components/ui/Field.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { EntityFormModal } from '../components/ui/EntityFormModal.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { questionSchema, toBody } from '../lib/resourceSchemas.js';
import { DIFFICULTY_BADGE, QSTATUS_BADGE, QUESTION_DIFFICULTIES, QUESTION_STATUSES, QUESTION_TOPICS } from '../lib/resourceConstants.js';
import { cn } from '../lib/cn.js';

const FIELDS = [
  { name: 'question', label: 'Question', type: 'textarea', rows: 2, required: true, wide: true, placeholder: 'Find the longest substring without repeating characters' },
  { name: 'company', label: 'Asked by (company)', placeholder: 'Google' },
  { name: 'topic', label: 'Topic', type: 'select', options: QUESTION_TOPICS },
  { name: 'difficulty', label: 'Difficulty', type: 'select', options: QUESTION_DIFFICULTIES },
  { name: 'status', label: 'Confidence', type: 'select', options: QUESTION_STATUSES },
  { name: 'link', label: 'Reference link', type: 'url', placeholder: 'https://leetcode.com/problems/…', wide: true },
  { name: 'application', type: 'application', wide: true },
  { name: 'answer', label: 'Your answer / approach', type: 'textarea', rows: 5, wide: true },
];
const EMPTY = { question: '', company: '', topic: 'DSA', difficulty: 'Medium', status: 'To Review', link: '', application: '', answer: '' };
const NEXT_STATUS = { 'To Review': 'Practiced', Practiced: 'Confident', Confident: 'To Review' };

function QuestionCard({ q, onEdit, onDelete, onCycle }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.li layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <GlassCard className="p-4">
        <div className="flex items-start gap-3">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="min-w-0 flex-1 text-left">
            <p className="font-medium text-slate-900 dark:text-white">{q.question}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Badge>{q.topic}</Badge>
              <Badge className={DIFFICULTY_BADGE[q.difficulty]}>{q.difficulty}</Badge>
              {q.company && <Badge>{q.company}</Badge>}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onCycle(q)}
            title="Click to change confidence"
            aria-label={`Confidence: ${q.status}. Click to change`}
            className={cn('shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition active:scale-95', QSTATUS_BADGE[q.status])}
          >
            {q.status}
          </button>
          <ChevronDown className={cn('mt-1 size-4 shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-3 border-t border-slate-900/5 pt-3 dark:border-white/10">
                {q.answer ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-300">{q.answer}</p>
                ) : (
                  <p className="text-sm text-slate-400">No answer written yet.</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {q.link && (
                    <a href={q.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                      Reference <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  )}
                  <div className="ml-auto flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(q)}>
                      <Pencil className="size-3.5" aria-hidden="true" /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onDelete(q)} className="text-rose-600">
                      <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </motion.li>
  );
}

export default function QuestionBank() {
  const [filters, setFilters] = useState({ q: '', topic: '', difficulty: '', status: '' });
  const q = useDebounce(filters.q, 300);
  const params = { ...filters, q };
  const { list, create, update, patchOptimistic, remove } = useResource('questions', params);
  const all = useResource('questions').list; // unfiltered, for the progress numbers
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const total = all.data?.length ?? 0;
  const confident = all.data?.filter((x) => x.status === 'Confident').length ?? 0;
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));

  const save = async (values) => {
    const body = toBody(values, { nullable: ['application'] });
    if (editing === 'new') await create.mutateAsync(body);
    else await update.mutateAsync({ id: editing.id, body });
    toast.success(editing === 'new' ? 'Question added' : 'Question updated');
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Question bank"
        description={total ? `${confident} of ${total} questions you feel confident about` : 'Questions you were asked, and how you’d answer them'}
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus className="size-4" aria-hidden="true" /> Add question
          </Button>
        }
      />
      <div className="glass mb-5 grid grid-cols-2 gap-3 p-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <Input aria-label="Search questions" type="search" placeholder="Search questions, answers, companies…" value={filters.q} onChange={(e) => set({ q: e.target.value })} leftIcon={<Search className="size-4" aria-hidden="true" />} className="col-span-2 md:col-span-1" />
        <Select aria-label="Topic" placeholder="All topics" options={QUESTION_TOPICS} value={filters.topic} onChange={(e) => set({ topic: e.target.value })} />
        <Select aria-label="Difficulty" placeholder="Any difficulty" options={QUESTION_DIFFICULTIES} value={filters.difficulty} onChange={(e) => set({ difficulty: e.target.value })} />
        <Select aria-label="Confidence" placeholder="Any confidence" options={QUESTION_STATUSES} value={filters.status} onChange={(e) => set({ status: e.target.value })} className="col-span-2 md:col-span-1" />
      </div>

      <QueryState
        query={list}
        isEmpty={(list.data ?? []).length === 0}
        empty={{
          icon: BookOpenCheck,
          title: total ? 'No questions match' : 'Start your question bank',
          description: 'Log each interview question with your approach, then mark it Practiced or Confident as you revise.',
          action: !total && <Button onClick={() => setEditing('new')}>Add your first question</Button>,
        }}
      >
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.data?.map((item) => (
            <QuestionCard
              key={item.id}
              q={item}
              onEdit={setEditing}
              onDelete={setDeleting}
              onCycle={(x) => patchOptimistic.mutate({ id: x.id, body: { status: NEXT_STATUS[x.status] } })}
            />
          ))}
        </ul>
      </QueryState>

      <EntityFormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add question' : 'Edit question'}
        fields={FIELDS}
        schema={questionSchema}
        loading={create.isPending || update.isPending}
        defaultValues={editing && editing !== 'new' ? { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, editing[k] ?? ''])), application: editing.application?.id ?? '' } : EMPTY}
        onSubmit={save}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this question?"
        description="Your answer notes will be removed too."
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => (setDeleting(null), toast.success('Question deleted')) })}
      />
    </>
  );
}
