import { Link } from 'react-router-dom';
import { Brain, CheckCircle2, ExternalLink, GraduationCap, ListOrdered, ShieldAlert, ShieldCheck, Users, XCircle } from 'lucide-react';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Badge } from '../ui/Badge.jsx';
import { SkeletonList } from '../ui/Skeleton.jsx';
import { ErrorState } from '../ui/EmptyState.jsx';
import { MatchRing, ChanceBar } from './MatchRing.jsx';
import { useOpening } from '../../hooks/useOpenings.js';
import { formatCTC, formatDate } from '../../lib/format.js';

const Section = ({ icon: Icon, title, children }) => (
  <section className="mt-5">
    <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
      <Icon className="size-4 text-indigo-500" aria-hidden="true" /> {title}
    </h3>
    {children}
  </section>
);

/** Opening details: AI match, skill gap, eligibility, hiring process and the apply action. */
export function OpeningModal({ openingId, onClose, onApply, applying }) {
  const query = useOpening(openingId);
  const o = query.data;
  return (
    <Modal
      open={Boolean(openingId)}
      onClose={onClose}
      size="lg"
      title={o ? o.role : 'Opening'}
      description={o ? `${o.company} · ${o.location} · ${o.type}` : undefined}
      footer={
        o && (
          <>
            <a href={o.applyUrl} target="_blank" rel="noopener noreferrer" className="mr-auto flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600 dark:text-slate-400">
              Company website <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            {o.applicationId ? (
              <Link to={`/applications/${o.applicationId}`} className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-300">
                View in your pipeline →
              </Link>
            ) : (
              <Button onClick={() => onApply(o)} loading={applying}>
                Apply now
              </Button>
            )}
          </>
        )
      }
    >
      {query.isPending ? (
        <SkeletonList rows={4} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : (
        <div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-slate-900/5 p-3 dark:bg-white/5">
              <MatchRing value={o.match} size={56} />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">AI match score</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">How well your skills fit this role</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/5 p-3 dark:bg-white/5">
              <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Interview chance</p>
              <ChanceBar value={o.chance} />
              {o.factors.length > 0 && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{o.factors.join(' · ')}</p>}
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{o.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
            <Badge>{formatCTC(o.ctc, o.compensationUnit)}</Badge>
            <Badge>{o.mode}</Badge>
            <Badge>{o.positions} open positions</Badge>
            {o.deadline && <Badge>Apply by {formatDate(o.deadline)}</Badge>}
            <Badge className="gap-1">
              <Users className="size-3" aria-hidden="true" /> {o.applicants} applied on PlacementPal
            </Badge>
          </div>

          <Section icon={Brain} title="Skill gap">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">You have ({o.matchedSkills.length})</p>
                <ul className="flex flex-col gap-1 text-sm">
                  {o.matchedSkills.length ? o.matchedSkills.map((s) => (
                    <li key={s} className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200"><CheckCircle2 className="size-3.5 text-emerald-500" aria-hidden="true" />{s}</li>
                  )) : <li className="text-slate-400">None yet</li>}
                </ul>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium text-rose-600 dark:text-rose-400">To learn ({o.missingSkills.length})</p>
                <ul className="flex flex-col gap-1 text-sm">
                  {o.missingSkills.length ? o.missingSkills.map((s) => (
                    <li key={s} className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200"><XCircle className="size-3.5 text-rose-500" aria-hidden="true" />{s}</li>
                  )) : <li className="text-slate-400">Nothing — you cover every skill</li>}
                </ul>
              </div>
            </div>
          </Section>

          <Section icon={GraduationCap} title="Eligibility">
            {o.eligible ? (
              <p className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400"><ShieldCheck className="size-4" aria-hidden="true" /> You meet the criteria</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {o.eligibilityReasons.map((r) => (
                  <li key={r} className="flex items-center gap-1.5 text-sm text-amber-700 dark:text-amber-400"><ShieldAlert className="size-4" aria-hidden="true" /> {r}</li>
                ))}
              </ul>
            )}
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              CGPA {o.minCgpa}+ · {o.branches.join(', ')} · batch {o.batch.join(' / ')}
              {o.profileIncomplete && <> · <Link to="/settings" className="text-indigo-600 hover:underline dark:text-indigo-300">complete your profile</Link> for an exact check</>}
            </p>
          </Section>

          {o.process.length > 0 && (
            <Section icon={ListOrdered} title="Hiring process">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs">
                {o.process.map((step, i) => (
                  <li key={`${step}-${i}`} className="flex items-center gap-1.5">
                    <span className="rounded-lg bg-indigo-500/10 px-2 py-1 font-medium text-indigo-700 dark:text-indigo-300">{i + 1}. {step}</span>
                    {i < o.process.length - 1 && <span className="text-slate-300" aria-hidden="true">→</span>}
                  </li>
                ))}
              </ol>
            </Section>
          )}

          <p className="mt-5 text-[11px] text-slate-400">
            Sample opening for the demo. Applying adds it to your PlacementPal pipeline; confirm the role on the company’s careers site.{' '}
            <Link to={`/companies/${o.companySlug}`} className="text-indigo-600 hover:underline dark:text-indigo-300">More about {o.company}</Link>
          </p>
        </div>
      )}
    </Modal>
  );
}
