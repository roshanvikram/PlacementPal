import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MessagesSquare, Plus, Users } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../hooks/useAuth.js';
import { useActivity, useOverview, useRecent, useUpcoming } from '../hooks/useStats.js';
import { useQuickAdd } from '../context/QuickAddContext.jsx';
import { greeting } from '../lib/format.js';
import { GlassCard, CardHeader } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton, SkeletonList } from '../components/ui/Skeleton.jsx';
import { ErrorState } from '../components/ui/EmptyState.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
// Charts pull in recharts (~120 kB gzip): load them after the numbers are on screen.
const StatusDonut = lazy(() => import('../components/dashboard/StatusDonut.jsx').then((m) => ({ default: m.StatusDonut })));
const ActivityChart = lazy(() => import('../components/dashboard/ActivityChart.jsx').then((m) => ({ default: m.ActivityChart })));
import { InsightCard } from '../components/charts/InsightCard.jsx';
import { UpcomingList } from '../components/dashboard/UpcomingList.jsx';
import { RecommendedCard } from '../components/dashboard/RecommendedCard.jsx';
import { RecentActivity } from '../components/dashboard/RecentActivity.jsx';

// "+3 vs last week" for the total card
function weekDelta(weeks) {
  if (!weeks?.length) return 'Across all statuses';
  const diff = (weeks.at(-1)?.count ?? 0) - (weeks.at(-2)?.count ?? 0);
  return `${diff >= 0 ? '+' : ''}${diff} vs last week`;
}

// Renders loading / error / content for one async section.
function Section({ query, skeleton, children }) {
  if (query.isPending) return skeleton;
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />;
  return children(query.data);
}

export default function Dashboard() {
  const { user } = useAuth();
  const { openQuickAdd } = useQuickAdd();
  const overview = useOverview();
  const activity = useActivity();
  const upcoming = useUpcoming();
  const recent = useRecent();

  const o = overview.data;
  const loadingStats = overview.isPending;
  const weekly = activity.data?.map((w) => w.count);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{format(new Date(), 'EEEE, d MMMM')}</p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[2rem] dark:text-white">
            {greeting()}, {user?.name?.split(' ')[0]}
          </h1>
        </div>
        <Button onClick={() => openQuickAdd()}>
          <Plus className="size-4" aria-hidden="true" /> Add application
        </Button>
      </div>

      {overview.isError ? (
        <GlassCard>
          <ErrorState error={overview.error} onRetry={overview.refetch} />
        </GlassCard>
      ) : (
        <motion.div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.06 } } }}
        >
          <StatCard
            label="Total applications"
            value={o?.total ?? 0}
            icon={Briefcase}
            tint="bg-indigo-500/12 text-indigo-600 dark:text-indigo-300"
            caption={weekDelta(activity.data)}
            trend={weekly}
            trendColor="#6366f1"
            loading={loadingStats}
          />
          <StatCard
            label="Response rate"
            value={o?.responseRate ?? 0}
            suffix="%"
            decimals={1}
            icon={MessagesSquare}
            tint="bg-sky-500/12 text-sky-600 dark:text-sky-300"
            caption="Companies that replied"
            loading={loadingStats}
          />
          <StatCard
            label="Interviews this week"
            value={o?.roundsNext7Days ?? 0}
            icon={Users}
            tint="bg-violet-500/12 text-violet-600 dark:text-violet-300"
            caption={`${o?.roundsCleared ?? 0} of ${o?.roundsTotal ?? 0} rounds cleared`}
            loading={loadingStats}
          />
          <motion.div variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
            {loadingStats ? (
              <Skeleton className="h-full min-h-36 rounded-2xl" />
            ) : (
              <InsightCard
                label="Offers"
                value={o?.byStatus?.Offer ?? 0}
                suffix=""
                caption={`${o?.offerRate ?? 0}% offer rate`}
                compact
                className="h-full"
              />
            )}
          </motion.div>
        </motion.div>
      )}

      <div className="mb-6">
        <RecommendedCard />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <GlassCard className="p-5 lg:col-span-3">
          <CardHeader title="Upcoming in 7 days" description="Deadlines and interview rounds" />
          <Section query={upcoming} skeleton={<SkeletonList rows={4} />}>
            {(items) => <UpcomingList items={items} />}
          </Section>
        </GlassCard>
        <GlassCard className="p-5 lg:col-span-2">
          <CardHeader title="Status breakdown" />
          <Section
            query={overview}
            skeleton={
              <div className="flex items-center gap-6">
                <Skeleton className="size-44 rounded-full" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-3" />
                  <Skeleton className="h-3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            }
          >
            {(data) => <Suspense fallback={<Skeleton className="h-56 rounded-2xl" />}><StatusDonut byStatus={data.byStatus} total={data.total} /></Suspense>}
          </Section>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <GlassCard className="p-5 lg:col-span-3">
          <CardHeader title="Weekly activity" description="Applications sent over the last 8 weeks" />
          <Section query={activity} skeleton={<Skeleton className="h-56" />}>
            {(data) => <Suspense fallback={<Skeleton className="h-56 rounded-2xl" />}><ActivityChart data={data} /></Suspense>}
          </Section>
        </GlassCard>
        <GlassCard className="p-5 lg:col-span-2">
          <CardHeader title="Recent activity" />
          <Section query={recent} skeleton={<SkeletonList rows={4} />}>
            {(items) => <RecentActivity items={items} />}
          </Section>
        </GlassCard>
      </div>
    </div>
  );
}
