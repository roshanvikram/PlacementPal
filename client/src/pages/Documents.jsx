import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Copy, ExternalLink, FileText, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useResource } from '../hooks/useResource.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { ConfirmDialog } from '../components/ui/Modal.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { EntityFormModal } from '../components/ui/EntityFormModal.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { documentSchema } from '../lib/resourceSchemas.js';
import { DOCUMENT_KINDS } from '../lib/resourceConstants.js';
import { formatRelative } from '../lib/format.js';
import { cn } from '../lib/cn.js';

const FIELDS = [
  { name: 'title', label: 'Title', required: true, placeholder: 'Resume — Backend focus' },
  { name: 'kind', label: 'Type', type: 'select', options: DOCUMENT_KINDS },
  { name: 'url', label: 'Link', type: 'url', required: true, placeholder: 'https://drive.google.com/…', wide: true, hint: 'Google Drive, Dropbox, GitHub, portfolio site…' },
  { name: 'version', label: 'Version', placeholder: 'v3' },
  { name: 'isPrimary', label: 'Use as my primary one of this type', type: 'checkbox' },
  { name: 'notes', label: 'Notes', type: 'textarea', wide: true, placeholder: 'Tailored for SDE roles, highlights the payments project.' },
];
const EMPTY = { title: '', kind: 'Resume', url: '', version: '', isPrimary: false, notes: '' };

const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

export default function Documents() {
  const [kind, setKind] = useState('');
  const { list, create, update, patchOptimistic, remove } = useResource('documents', { kind });
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const save = async (values) => {
    if (editing === 'new') await create.mutateAsync(values);
    else await update.mutateAsync({ id: editing.id, body: values });
    toast.success(editing === 'new' ? 'Document added' : 'Document updated');
    setEditing(null);
  };

  const copy = async (doc) => {
    try {
      await navigator.clipboard.writeText(doc.url);
      toast.success('Link copied');
    } catch {
      toast.error('Couldn’t copy — your browser blocked clipboard access');
    }
  };

  const docs = list.data ?? [];
  return (
    <>
      <PageHeader
        title="Documents"
        description="Every resume version and portfolio link in one place"
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus className="size-4" aria-hidden="true" /> Add document
          </Button>
        }
      />
      <div className="mb-5 overflow-x-auto pb-1">
        <SegmentedControl
          id="doc-kind"
          label="Type"
          value={kind}
          onChange={setKind}
          options={[{ value: '', label: 'All' }, ...DOCUMENT_KINDS.slice(0, 4).map((k) => ({ value: k, label: k }))]}
        />
      </div>

      <QueryState
        query={list}
        isEmpty={docs.length === 0}
        empty={{ icon: FileText, title: 'No documents yet', description: 'Add links to your resume versions so you always know which one you sent where.' }}
      >
        <motion.ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.04 } } }}>
          {docs.map((d) => (
            <motion.li key={d.id} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
              <GlassCard hover className={cn('relative flex h-full flex-col overflow-hidden p-4', d.isPrimary && 'ring-2 ring-amber-400/60')}>
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-pink-500/15 text-indigo-600 dark:text-indigo-300">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900 dark:text-white">{d.title}</p>
                    <p className="truncate text-xs text-slate-500">{host(d.url)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => patchOptimistic.mutate({ id: d.id, body: { isPrimary: !d.isPrimary } })}
                    aria-pressed={d.isPrimary}
                    aria-label={d.isPrimary ? `Unset ${d.title} as primary` : `Set ${d.title} as primary`}
                    className={cn('grid size-8 place-items-center rounded-lg', d.isPrimary ? 'text-amber-500' : 'text-slate-300 hover:text-amber-500 dark:text-slate-600')}
                  >
                    <Star className="size-4" fill={d.isPrimary ? 'currentColor' : 'none'} aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge>{d.kind}</Badge>
                  {d.version && <Badge>{d.version}</Badge>}
                  {d.isPrimary && <Badge className="bg-amber-500/12 text-amber-700 ring-amber-500/25 dark:text-amber-300">Primary</Badge>}
                </div>
                {d.notes && <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{d.notes}</p>}
                <div className="mt-auto flex items-center gap-1 pt-4">
                  <span className="text-xs text-slate-400">Updated {formatRelative(d.updatedAt)}</span>
                  <div className="ml-auto flex">
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-900/5 hover:text-indigo-600 dark:hover:bg-white/10" aria-label={`Open ${d.title}`}>
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                    <Button variant="ghost" size="icon-sm" onClick={() => copy(d)} aria-label={`Copy link to ${d.title}`}>
                      <Copy className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => setEditing(d)} aria-label={`Edit ${d.title}`}>
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(d)} aria-label={`Delete ${d.title}`}>
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </GlassCard>
            </motion.li>
          ))}
        </motion.ul>
      </QueryState>

      <EntityFormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add document' : 'Edit document'}
        fields={FIELDS}
        schema={documentSchema}
        loading={create.isPending || update.isPending}
        defaultValues={editing && editing !== 'new' ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, editing[k] ?? EMPTY[k]])) : EMPTY}
        onSubmit={save}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.title}?`}
        description="Only the link is removed — the file itself stays wherever it’s stored."
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => (setDeleting(null), toast.success('Document deleted')) })}
      />
    </>
  );
}
