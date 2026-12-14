import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Briefcase, Globe, Mail, Pencil, Phone, Plus, Search, Trash2, UserCheck, Users } from 'lucide-react';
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
import { CompanyAvatar } from '../components/ui/CompanyAvatar.jsx';
import { contactSchema, toBody } from '../lib/resourceSchemas.js';
import { CONTACT_RELATIONS } from '../lib/resourceConstants.js';
import { formatRelative, toDateInput } from '../lib/format.js';

const FIELDS = [
  { name: 'name', label: 'Name', required: true, placeholder: 'Priya Sharma' },
  { name: 'relation', label: 'Relation', type: 'select', options: CONTACT_RELATIONS },
  { name: 'company', label: 'Company', placeholder: 'Atlassian' },
  { name: 'title', label: 'Title', placeholder: 'Senior SRE' },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'priya@company.com' },
  { name: 'phone', label: 'Phone', type: 'tel', placeholder: '+91 98765 43210' },
  { name: 'linkedin', label: 'LinkedIn', type: 'url', placeholder: 'https://linkedin.com/in/…', wide: true },
  { name: 'lastContactedAt', label: 'Last contacted', type: 'date' },
  { name: 'application', type: 'application' },
  { name: 'notes', label: 'Notes', type: 'textarea', wide: true, placeholder: 'Met at the campus talk. Happy to refer for backend roles.' },
];
const EMPTY = { name: '', relation: 'Recruiter', company: '', title: '', email: '', phone: '', linkedin: '', lastContactedAt: '', application: '', notes: '' };

const iconLink = 'grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-900/5 hover:text-indigo-600 dark:hover:bg-white/10';

export default function Contacts() {
  const [search, setSearch] = useState('');
  const [relation, setRelation] = useState('');
  const q = useDebounce(search, 300);
  const { list, create, update, patchOptimistic, remove } = useResource('contacts', { q, relation });
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const save = async (values) => {
    const body = toBody(values, { dates: ['lastContactedAt'], nullable: ['application'] });
    if (editing === 'new') await create.mutateAsync(body);
    else await update.mutateAsync({ id: editing.id, body });
    toast.success(editing === 'new' ? 'Contact added' : 'Contact updated');
    setEditing(null);
  };

  const contacts = list.data ?? [];
  return (
    <>
      <PageHeader
        title="Contacts"
        description="Recruiters, referrers and alumni — and when you last reached out"
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus className="size-4" aria-hidden="true" /> Add contact
          </Button>
        }
      />
      <div className="glass mb-5 grid grid-cols-1 gap-3 p-3 sm:grid-cols-[2fr_1fr]">
        <Input aria-label="Search contacts" type="search" placeholder="Search name, company or title…" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<Search className="size-4" aria-hidden="true" />} />
        <Select aria-label="Relation" placeholder="All relations" options={CONTACT_RELATIONS} value={relation} onChange={(e) => setRelation(e.target.value)} />
      </div>

      <QueryState
        query={list}
        isEmpty={contacts.length === 0}
        empty={{
          icon: Users,
          title: search || relation ? 'No contacts match' : 'No contacts yet',
          description: 'Keep track of the people who can refer you, schedule your rounds or give you advice.',
        }}
      >
        <motion.ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.03 } } }}>
          {contacts.map((c) => {
            const stale = !c.lastContactedAt || Date.now() - new Date(c.lastContactedAt) > 21 * 864e5;
            return (
              <motion.li key={c.id} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
                <GlassCard hover className="flex h-full flex-col p-4">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar name={c.name} className="size-11 rounded-full" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">{c.name}</p>
                      <p className="truncate text-sm text-slate-500 dark:text-slate-400">{[c.title, c.company].filter(Boolean).join(' · ') || '—'}</p>
                    </div>
                    <Badge>{c.relation}</Badge>
                  </div>
                  {c.notes && <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.notes}</p>}
                  {c.application && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                      <Briefcase className="size-3.5" aria-hidden="true" /> {c.application.company} — {c.application.role}
                    </p>
                  )}
                  <div className="mt-auto flex items-center gap-1 pt-4">
                    {c.email && (
                      <a href={`mailto:${c.email}`} className={iconLink} aria-label={`Email ${c.name}`}>
                        <Mail className="size-4" aria-hidden="true" />
                      </a>
                    )}
                    {c.phone && (
                      <a href={`tel:${c.phone.replace(/\s/g, '')}`} className={iconLink} aria-label={`Call ${c.name}`}>
                        <Phone className="size-4" aria-hidden="true" />
                      </a>
                    )}
                    {c.linkedin && (
                      <a href={c.linkedin} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label={`${c.name} on LinkedIn`}>
                        <Globe className="size-4" aria-hidden="true" />
                      </a>
                    )}
                    <span className={`ml-1 text-xs ${stale ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                      {c.lastContactedAt ? `Contacted ${formatRelative(c.lastContactedAt)}` : 'Never contacted'}
                    </span>
                    <div className="ml-auto flex">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Mark ${c.name} as contacted today`}
                        title="Contacted today"
                        onClick={() =>
                          patchOptimistic.mutate({ id: c.id, body: { lastContactedAt: new Date().toISOString() } }, { onSuccess: () => toast.success(`Logged contact with ${c.name}`) })
                        }
                      >
                        <UserCheck className="size-4" aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`}>
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}>
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </GlassCard>
              </motion.li>
            );
          })}
        </motion.ul>
      </QueryState>

      <EntityFormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add contact' : 'Edit contact'}
        fields={FIELDS}
        schema={contactSchema}
        loading={create.isPending || update.isPending}
        defaultValues={
          editing && editing !== 'new'
            ? { ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, editing[k] ?? ''])), lastContactedAt: toDateInput(editing.lastContactedAt), application: editing.application?.id ?? '' }
            : EMPTY
        }
        onSubmit={save}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description="This contact will be removed permanently."
        loading={remove.isPending}
        onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => (setDeleting(null), toast.success('Contact deleted')) })}
      />
    </>
  );
}
