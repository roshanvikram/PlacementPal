import { GlassCard } from './GlassCard.jsx';
import { SkeletonList } from './Skeleton.jsx';
import { EmptyState, ErrorState } from './EmptyState.jsx';

/** Loading / error / empty / content switch shared by the resource pages. */
export function QueryState({ query, isEmpty, empty, children, skeletonRows = 5 }) {
  if (query.isPending)
    return (
      <GlassCard className="p-5">
        <SkeletonList rows={skeletonRows} />
      </GlassCard>
    );
  if (query.isError)
    return (
      <GlassCard>
        <ErrorState error={query.error} onRetry={query.refetch} />
      </GlassCard>
    );
  if (isEmpty)
    return (
      <GlassCard>
        <EmptyState {...empty} />
      </GlassCard>
    );
  return children;
}
