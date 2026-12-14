import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Brain, Compass, Search, Sparkles } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input, Select } from '../components/ui/Field.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { OpeningCard } from '../components/opportunities/OpeningCard.jsx';
import { OpeningModal } from '../components/opportunities/OpeningModal.jsx';
import { useOpenings, useOpeningActions } from '../hooks/useOpenings.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useAuth } from '../hooks/useAuth.js';

const TYPES = ['Internship', 'Full-time', 'Internship+PPO'];
const MODES = ['On-site', 'Hybrid', 'Remote'];
const SORTS = [
  { value: 'match', label: 'Best match' },
  { value: 'chance', label: 'Highest chance' },
  { value: 'deadline', label: 'Closing soon' },
  { value: 'pay', label: 'Highest pay' },
  { value: 'newest', label: 'Newest' },
];

export default function Opportunities() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ type: '', mode: '', sector: '', location: '', sort: 'match', eligible: false, hideApplied: false });
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 300);
  const openId = params.get('open');

  const set = (key) => (e) => {
    setFilters((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
    setPage(1);
  };

  const query = useOpenings({ ...filters, q, saved: tab === 'saved', page, limit: 24 });
  const { apply, toggleSave } = useOpeningActions();
  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const open = useCallback((o) => setParams((p) => { p.set('open', o.id); return p; }), [setParams]);
  const close = () => setParams((p) => { p.delete('open'); return p; });
  const onApply = useCallback((o) => apply.mutate(o), [apply]);
  const onToggleSave = useCallback((o) => toggleSave.mutate(o), [toggleSave]);

  return (
    <>
      <PageHeader
        title="Opportunities"
        description={meta ? `${meta.facets.openings} openings from ${meta.facets.companies} companies, ranked for you by AI` : 'Openings ranked for you by AI'}
        actions={
          <Link to="/companies" className="glass flex h-10 items-center gap-2 !rounded-xl px-4 text-sm font-medium text-slate-700 hover:text-indigo-600 dark:text-slate-200">
            <Compass className="size-4" aria-hidden="true" /> Browse companies
          </Link>
        }
      />

      {!user.skills?.length && (
        <GlassCard className="mb-4 flex items-center gap-3 p-4 text-sm">
          <Sparkles className="size-5 shrink-0 text-indigo-500" aria-hidden="true" />
          <p className="text-slate-600 dark:text-slate-300">
            Add your skills, CGPA and branch in <Link to="/settings" className="font-medium text-indigo-600 hover:underline dark:text-indigo-300">Settings</Link> to get accurate match scores and eligibility checks.
          </p>
        </GlassCard>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Show"
          id="opp-tab"
          value={tab}
          onChange={(v) => { setTab(v); setPage(1); }}
          options={[
            { value: 'all', label: 'All openings', icon: Sparkles },
            { value: 'saved', label: 'Saved', icon: Bookmark },
          ]}
        />
        {meta?.model && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400" title="Logistic regression fitted to your own application outcomes, starting from a sensible prior">
            <Brain className="size-4 text-indigo-500" aria-hidden="true" />
            {meta.model.trainedOn > 0 ? `Interview chance learned from ${meta.model.trainedOn} of your past applications` : 'Interview chance improves as you log application outcomes'}
          </p>
        )}
      </div>

      <div className="glass mb-5 grid grid-cols-2 gap-3 p-3 lg:grid-cols-[2fr_repeat(5,1fr)]">
        <Input className="col-span-2 lg:col-span-1" aria-label="Search openings" type="search" placeholder="Company, role or skill…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} leftIcon={<Search className="size-4" aria-hidden="true" />} />
        <Select aria-label="Type" placeholder="All types" options={TYPES} value={filters.type} onChange={set('type')} />
        <Select aria-label="Work mode" placeholder="Any mode" options={MODES} value={filters.mode} onChange={set('mode')} />
        <Select aria-label="Sector" placeholder="All sectors" options={meta?.facets.sectors ?? []} value={filters.sector} onChange={set('sector')} />
        <Select aria-label="Location" placeholder="Any location" options={meta?.facets.locations ?? []} value={filters.location} onChange={set('location')} />
        <Select aria-label="Sort by" options={SORTS} value={filters.sort} onChange={set('sort')} />
        <div className="col-span-2 flex flex-wrap gap-4 px-1 text-sm text-slate-600 lg:col-span-6 dark:text-slate-300">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="size-4 accent-indigo-600" checked={filters.eligible} onChange={set('eligible')} /> Only roles I’m eligible for
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="size-4 accent-indigo-600" checked={filters.hideApplied} onChange={set('hideApplied')} /> Hide roles I applied to
          </label>
          {meta && <span className="ml-auto text-slate-400" aria-live="polite">{meta.total} result{meta.total === 1 ? '' : 's'}</span>}
        </div>
      </div>

      <QueryState
        query={query}
        isEmpty={items.length === 0}
        skeletonRows={6}
        empty={{
          icon: tab === 'saved' ? Bookmark : Search,
          title: tab === 'saved' ? 'No saved openings' : 'No openings match',
          description: tab === 'saved' ? 'Tap the bookmark on any opening to keep it here.' : 'Try clearing a filter or searching for a skill like “React”.',
        }}
      >
        <ul className={`grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 ${query.isPlaceholderData ? 'opacity-60' : ''}`}>
          {items.map((o) => (
            <li key={o.id}>
              <OpeningCard opening={o} onOpen={open} onApply={onApply} onToggleSave={onToggleSave} applying={apply.isPending && apply.variables?.id === o.id} />
            </li>
          ))}
        </ul>
        {meta && meta.totalPages > 1 && (
          <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pages">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => { setPage((p) => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Previous</Button>
            <span className="text-sm text-slate-500">Page {meta.page} of {meta.totalPages}</span>
            <Button variant="secondary" size="sm" disabled={page >= meta.totalPages} onClick={() => { setPage((p) => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Next</Button>
          </nav>
        )}
      </QueryState>

      <OpeningModal openingId={openId} onClose={close} onApply={onApply} applying={apply.isPending} />
    </>
  );
}
