import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, ExternalLink, FileQuestion, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApplication, useRoundMutations, useRounds, useUpdateStatus } from '../hooks/useApplications.js';
import { useDeleteWithUndo } from '../hooks/useDeleteWithUndo.js';
import { STATUSES, STATUS_META } from '../lib/constants.js';
import { formatCTC, formatDate, formatDateTime, formatRelative, toDateTimeInput } from '../lib/format.js';
import { GlassCard, CardHeader } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Select } from '../components/ui/Field.jsx';
import { Badge, StatusBadge } from '../components/ui/Badge.jsx';
import { CompanyAvatar } from '../components/ui/CompanyAvatar.jsx';
import { Skeleton, SkeletonList } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/EmptyState.jsx';
import { ConfirmDialog, Modal } from '../components/ui/Modal.jsx';
import { ApplicationFormModal } from '../components/applications/ApplicationFormModal.jsx';
import { RoundTimeline } from '../components/rounds/RoundTimeline.jsx';
import { RoundForm } from '../components/rounds/RoundForm.jsx';
import { cn } from '../lib/cn.js';

const statusOptions = STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label }));

function InfoItem({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{children || '—'}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading application">
      <Skeleton className="h-36 rounded-2xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const appQuery = useApplication(id);
  const roundsQuery = useRounds(id);
  const rounds = useRoundMutations(id);
  const updateStatus = useUpdateStatus();
  const deleteWithUndo = useDeleteWithUndo();

  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [roundModal, setRoundModal] = useState(null); // null | 'new' | round
  const [roundToDelete, setRoundToDelete] = useState(null);

  if (appQuery.isPending) return <DetailSkeleton />;
  if (appQuery.isError) {
    const notFound = appQuery.error.status === 404 || appQuery.error.status === 400;
    return (
      <GlassCard className="mx-auto max-w-lg">
        {notFound ? (
          <EmptyState
            icon={FileQuestion}
            title="Application not found"
            description="It may have been deleted, or the link is wrong."
            action={<Button variant="secondary" onClick={() => navigate('/applications')}>Back to applications</Button>}
          />
        ) : (
          <ErrorState error={appQuery.error} onRetry={appQuery.refetch} />
        )}
      </GlassCard>
    );
  }

  const app = appQuery.data;

  const changeStatus = (status) =>
    updateStatus.mutate(
      { id: app.id, status },
      {
        onSuccess: () => toast.success(`Status set to ${STATUS_META[status].label}`),
        onError: (err) => toast.error(`Couldn't update status: ${err.message}`),
      }
    );

  const saveRound = async (body) => {
    if (roundModal === 'new') {
      await rounds.create.mutateAsync(body);
      toast.success('Round added');
    } else {
      await rounds.update.mutateAsync({ id: roundModal.id, body });
      toast.success('Round updated');
    }
    setRoundModal(null);
  };

  const removeRound = () =>
    rounds.remove.mutate(roundToDelete.id, {
      onSuccess: () => {
        toast.success('Round deleted');
        setRoundToDelete(null);
      },
      onError: (err) => toast.error(err.message),
    });

  const history = [...(app.statusHistory ?? [])].reverse();

  return (
    <div className="flex flex-col gap-6">
      <Link to="/applications" className="inline-flex w-fit items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
        <ArrowLeft className="size-4" aria-hidden="true" /> Applications
      </Link>

      <GlassCard strong className="relative overflow-hidden p-5 sm:p-6">
        <div
          className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full opacity-30 blur-3xl"
          style={{ background: STATUS_META[app.status].hex }}
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-start gap-4">
          <CompanyAvatar name={app.company} className="size-14 rounded-2xl text-lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{app.company}</h1>
              <StatusBadge status={app.status} />
            </div>
            <p className="mt-0.5 text-slate-600 dark:text-slate-300">{app.role}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge>{app.type}</Badge>
              <Badge>{app.priority} priority</Badge>
              {app.source && <Badge>via {app.source}</Badge>}
            </div>
          </div>
          <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
            <Select
              label="Status"
              options={statusOptions}
              value={app.status}
              onChange={(e) => changeStatus(e.target.value)}
              className="min-w-40 flex-1 sm:flex-none"
            />
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" aria-hidden="true" /> Edit
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setConfirmDelete(true)} aria-label="Delete application" className="text-rose-500 hover:bg-rose-500/10">
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
        <dl className="relative mt-6 grid grid-cols-2 gap-4 border-t border-slate-900/5 pt-5 sm:grid-cols-3 lg:grid-cols-6 dark:border-white/10">
          <InfoItem label={app.compensationUnit === 'per_month' ? 'Stipend' : 'CTC'}>{app.ctc != null && formatCTC(app.ctc, app.compensationUnit)}</InfoItem>
          <InfoItem label="Location">{app.location}</InfoItem>
          <InfoItem label="Applied on">{app.appliedOn && formatDate(app.appliedOn)}</InfoItem>
          <InfoItem label="Deadline">{app.deadline && formatDateTime(app.deadline)}</InfoItem>
          <InfoItem label="Last updated">{formatRelative(app.updatedAt)}</InfoItem>
          <InfoItem label="Job link">
            {app.jobLink && (
              <a href={app.jobLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400">
                Open posting <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            )}
          </InfoItem>
        </dl>
      </GlassCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <GlassCard className="p-5 lg:col-span-2">
          <CardHeader
            title="Interview rounds"
            description={roundsQuery.data ? `${roundsQuery.data.filter((r) => r.result === 'Cleared').length} of ${roundsQuery.data.length} cleared` : undefined}
            action={
              <Button size="sm" onClick={() => setRoundModal('new')}>
                <Plus className="size-4" aria-hidden="true" /> Add round
              </Button>
            }
          />
          {roundsQuery.isPending ? (
            <SkeletonList rows={3} />
          ) : roundsQuery.isError ? (
            <ErrorState error={roundsQuery.error} onRetry={roundsQuery.refetch} />
          ) : (
            <RoundTimeline rounds={roundsQuery.data} onAdd={() => setRoundModal('new')} onEdit={setRoundModal} onDelete={setRoundToDelete} />
          )}
        </GlassCard>

        <div className="flex flex-col gap-6">
          <GlassCard className="p-5">
            <CardHeader title="Status history" />
            <ol className="space-y-3">
              {history.map((h, i) => (
                <li key={`${h.status}-${h.changedAt}`} className="flex items-center gap-3">
                  <span className={cn('size-2.5 shrink-0 rounded-full', STATUS_META[h.status]?.dot, i > 0 && 'opacity-50')} aria-hidden="true" />
                  <span className={cn('text-sm', i === 0 ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400')}>
                    {STATUS_META[h.status]?.label}
                  </span>
                  <time dateTime={h.changedAt} className="ml-auto text-xs text-slate-500 tabular dark:text-slate-400">
                    {formatDate(h.changedAt, 'd MMM, h:mm a')}
                  </time>
                </li>
              ))}
            </ol>
          </GlassCard>
          <GlassCard className="p-5">
            <CardHeader
              title="Notes"
              action={
                <Button variant="ghost" size="icon-sm" onClick={() => setEditOpen(true)} aria-label="Edit notes">
                  <Pencil className="size-3.5" aria-hidden="true" />
                </Button>
              }
            />
            {app.notes ? (
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-300">{app.notes}</p>
            ) : (
              <p className="text-sm text-slate-400">No notes yet.</p>
            )}
          </GlassCard>
        </div>
      </div>

      <ApplicationFormModal open={editOpen} onClose={() => setEditOpen(false)} application={app} />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={`Delete ${app.company}?`}
        description="This removes the application and all of its interview rounds. You'll have 5 seconds to undo."
        onConfirm={() => {
          setConfirmDelete(false);
          deleteWithUndo(app);
          navigate('/applications');
        }}
      />
      <Modal
        open={Boolean(roundModal)}
        onClose={() => setRoundModal(null)}
        title={roundModal === 'new' ? 'Add round' : 'Edit round'}
        description={`${app.company} · ${app.role}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRoundModal(null)}>Cancel</Button>
            <Button type="submit" form="round-form" loading={rounds.create.isPending || rounds.update.isPending}>
              {roundModal === 'new' ? 'Add round' : 'Save round'}
            </Button>
          </>
        }
      >
        {roundModal && (
          <RoundForm
            key={roundModal === 'new' ? 'new' : roundModal.id}
            defaultValues={
              roundModal === 'new'
                ? { type: 'Technical', result: 'Pending', scheduledAt: '', notes: '' }
                : { type: roundModal.type, result: roundModal.result, scheduledAt: toDateTimeInput(roundModal.scheduledAt), notes: roundModal.notes ?? '' }
            }
            onSubmit={saveRound}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(roundToDelete)}
        onClose={() => setRoundToDelete(null)}
        title="Delete this round?"
        description={`The ${roundToDelete?.type} round will be removed permanently.`}
        loading={rounds.remove.isPending}
        onConfirm={removeRound}
      />
    </div>
  );
}
