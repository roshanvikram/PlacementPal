import { useCallback } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, ExternalLink, ListOrdered, MapPin, Users } from 'lucide-react';
import { GlassCard, CardHeader } from '../components/ui/GlassCard.jsx';
import { CompanyAvatar } from '../components/ui/CompanyAvatar.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { OpeningCard } from '../components/opportunities/OpeningCard.jsx';
import { OpeningModal } from '../components/opportunities/OpeningModal.jsx';
import { useCompany, useOpeningActions } from '../hooks/useOpenings.js';

export default function CompanyDetail() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const query = useCompany(slug);
  const { apply, toggleSave } = useOpeningActions();
  const c = query.data;

  const open = useCallback((o) => setParams((p) => { p.set('open', o.id); return p; }), [setParams]);
  const onApply = useCallback((o) => apply.mutate(o), [apply]);
  const onToggleSave = useCallback((o) => toggleSave.mutate(o), [toggleSave]);

  return (
    <>
      <Link to="/companies" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 dark:text-slate-400">
        <ArrowLeft className="size-4" aria-hidden="true" /> All companies
      </Link>
      <QueryState query={query} isEmpty={false}>
        {c && (
          <>
            <GlassCard strong className="mb-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <CompanyAvatar name={c.name} className="size-16 text-xl" />
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{c.name}</h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{c.about}</p>
                <p className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1"><Briefcase className="size-3.5" aria-hidden="true" /> {c.sector}</span>
                  <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden="true" /> {c.hq}</span>
                  <span className="flex items-center gap-1"><Users className="size-3.5" aria-hidden="true" /> {c.size} employees</span>
                </p>
              </div>
              <a href={c.website} target="_blank" rel="noopener noreferrer" className="glass flex h-10 items-center gap-2 self-start !rounded-xl px-4 text-sm font-medium text-slate-700 hover:text-indigo-600 sm:self-center dark:text-slate-200">
                Website <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            </GlassCard>

            <GlassCard className="mb-5 p-5">
              <CardHeader title="How they hire" description="Typical rounds for students" />
              <ol className="flex flex-wrap items-center gap-2 text-sm">
                {c.process.map((step, i) => (
                  <li key={`${step}-${i}`} className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 rounded-xl bg-indigo-500/10 px-3 py-1.5 font-medium text-indigo-700 dark:text-indigo-300">
                      <ListOrdered className="size-3.5" aria-hidden="true" /> {i + 1}. {step}
                    </span>
                    {i < c.process.length - 1 && <span className="text-slate-300" aria-hidden="true">→</span>}
                  </li>
                ))}
              </ol>
            </GlassCard>

            <h2 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">Open roles ({c.openings.length})</h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {c.openings.map((o) => (
                <li key={o.id}>
                  <OpeningCard opening={o} onOpen={open} onApply={onApply} onToggleSave={onToggleSave} applying={apply.isPending && apply.variables?.id === o.id} />
                </li>
              ))}
            </ul>
          </>
        )}
      </QueryState>
      <OpeningModal openingId={params.get('open')} onClose={() => setParams((p) => { p.delete('open'); return p; })} onApply={onApply} applying={apply.isPending} />
    </>
  );
}
