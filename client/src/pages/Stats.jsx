import { BarChart3 } from 'lucide-react';
import { useActivity, useOverview } from '../hooks/useStats.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard, CardHeader } from '../components/ui/GlassCard.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/EmptyState.jsx';
import { HatchedBars } from '../components/charts/HatchedBars.jsx';
import { InsightCard } from '../components/charts/InsightCard.jsx';
import { BreakdownBars } from '../components/charts/BreakdownBars.jsx';
import { StepChart } from '../components/charts/StepChart.jsx';
import { DotMatrix } from '../components/charts/DotMatrix.jsx';
import { CHART_COLORS } from '../lib/constants.js';

const conversion = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}% of previous` : '—');

function toRows(map = {}) {
  return Object.entries(map)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

export default function Stats() {
  const overview = useOverview();
  const activity = useActivity();

  if (overview.isPending) {
    return (
      <>
        <PageHeader title="Stats" description="How your placement season is going" />
        <div className="grid gap-6 lg:grid-cols-3" role="status" aria-label="Loading stats">
          <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </>
    );
  }
  if (overview.isError) {
    return (
      <>
        <PageHeader title="Stats" />
        <GlassCard>
          <ErrorState error={overview.error} onRetry={overview.refetch} />
        </GlassCard>
      </>
    );
  }

  const o = overview.data;
  if (o.total === 0) {
    return (
      <>
        <PageHeader title="Stats" />
        <GlassCard>
          <EmptyState icon={BarChart3} title="No stats yet" description="Add a few applications and your funnel, sources and trends show up here." />
        </GlassCard>
      </>
    );
  }

  const f = o.funnel;
  const funnel = [
    { label: 'Applied', value: f.applied, sublabel: 'submitted' },
    { label: 'OA / Test', value: f.oa, sublabel: conversion(f.oa, f.applied) },
    { label: 'Interview', value: f.interview, sublabel: conversion(f.interview, f.oa) },
    { label: 'Offer', value: f.offer, sublabel: conversion(f.offer, f.interview) },
  ];
  const weekly = activity.data ?? [];
  const thisWeek = weekly.at(-1)?.count ?? 0;
  const lastWeek = weekly.at(-2)?.count ?? 0;
  const delta = thisWeek - lastWeek;

  return (
    <>
      <PageHeader title="Stats" description="How your placement season is going" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <GlassCard className="p-5 sm:p-6 lg:col-span-2">
          <CardHeader title="Placement funnel" description="Applications that ever reached each stage" />
          <HatchedBars data={funnel} highlight={3} color="#4f46e5" ariaLabel={`Funnel: ${funnel.map((d) => `${d.label} ${d.value}`).join(', ')}`} />
        </GlassCard>

        <div className="flex flex-col gap-6">
          <InsightCard
            label="Offer rate"
            value={o.offerRate}
            decimals={1}
            caption={`${o.byStatus.Offer} offer${o.byStatus.Offer === 1 ? '' : 's'} from ${o.total - o.byStatus.Wishlist} submitted applications`}
          />
          <GlassCard className="p-5">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Response rate</p>
            <p className="mt-1 font-display text-4xl font-bold tracking-tight text-slate-900 tabular dark:text-white">{o.responseRate}%</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-900/5 dark:bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500" style={{ width: `${o.responseRate}%` }} />
            </div>
          </GlassCard>
        </div>

        <GlassCard className="p-5">
          <CardHeader title="Weekly applications" description="Last 8 weeks" />
          <div className="flex items-end justify-between gap-4">
            <p className="font-display text-4xl font-bold tracking-tight text-slate-900 tabular dark:text-white">{thisWeek}</p>
            <p className="text-right text-xs text-slate-500 dark:text-slate-400">
              vs last week
              <span className={`block text-sm font-semibold ${delta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {delta >= 0 ? '+' : ''}
                {delta}
              </span>
            </p>
          </div>
          {activity.isPending ? <Skeleton className="mt-4 h-40" /> : <StepChart data={weekly} />}
        </GlassCard>

        <GlassCard className="p-5">
          <CardHeader title="Rounds" description="Interview rounds cleared" />
          <p className="font-display text-4xl font-bold tracking-tight text-slate-900 tabular dark:text-white">
            {o.roundsCleared}
            <span className="text-xl text-slate-400"> / {o.roundsTotal}</span>
          </p>
          <DotMatrix data={weekly.map((w) => w.count)} rows={8} color="#10b981" className="mt-6 text-slate-400" />
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Dots show weekly application volume · {o.roundsNext7Days} rounds coming up</p>
        </GlassCard>

        <div className="grid gap-6">
          <GlassCard className="p-5">
            <CardHeader title="By source" />
            <BreakdownBars data={toRows(o.bySource)} colors={CHART_COLORS} />
          </GlassCard>
          <GlassCard className="p-5">
            <CardHeader title="By type" />
            <BreakdownBars data={toRows(o.byType)} colors={CHART_COLORS.slice(2)} />
          </GlassCard>
        </div>
      </div>
    </>
  );
}
