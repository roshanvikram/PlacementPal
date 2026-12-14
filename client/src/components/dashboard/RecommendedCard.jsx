import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { GlassCard, CardHeader } from '../ui/GlassCard.jsx';
import { CompanyAvatar } from '../ui/CompanyAvatar.jsx';
import { SkeletonList } from '../ui/Skeleton.jsx';
import { ErrorState } from '../ui/EmptyState.jsx';
import { MatchRing } from '../opportunities/MatchRing.jsx';
import { useRecommended } from '../../hooks/useOpenings.js';
import { formatCTC } from '../../lib/format.js';

/** Dashboard widget: the top AI-ranked openings the student hasn't applied to yet. */
export function RecommendedCard() {
  const query = useRecommended();
  const items = query.data?.data ?? [];
  return (
    <GlassCard className="p-5">
      <CardHeader
        title={<span className="flex items-center gap-1.5"><Sparkles className="size-4 text-indigo-500" aria-hidden="true" /> Recommended for you</span>}
        description="Ranked by your skills and past results"
        action={<Link to="/opportunities" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-300">See all</Link>}
      />
      {query.isPending ? (
        <SkeletonList rows={3} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">You’ve applied to every role that fits — check back soon.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((o) => (
            <li key={o.id}>
              <Link to={`/opportunities?open=${o.id}`} className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-slate-900/5 dark:hover:bg-white/5">
                <CompanyAvatar name={o.company} className="size-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{o.role}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{o.company} · {formatCTC(o.ctc, o.compensationUnit)} · {o.chance}% chance</p>
                </div>
                <MatchRing value={o.match} size={40} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
