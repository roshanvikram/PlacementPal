import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Flame, Minus, Plus, Target, Trophy } from 'lucide-react';
import { useGoals } from '../hooks/useInsights.js';
import { useAuth } from '../hooks/useAuth.js';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard, CardHeader } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { ErrorState } from '../components/ui/EmptyState.jsx';
import { HatchedBars } from '../components/charts/HatchedBars.jsx';
import { formatDate } from '../lib/format.js';
import { useCountUp } from '../hooks/useCountUp.js';

function ProgressRing({ value, size = 180, stroke = 14 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
      <defs>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-slate-900/5 dark:text-white/10" />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="url(#ring)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - (c * value) / 100 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

export default function Goals() {
  const { data, isPending, isError, error, refetch } = useGoals();
  const { user, updateUser } = useAuth();
  const qc = useQueryClient();
  const [saving, setSaving] = useState(false);
  const progress = useCountUp(data?.progress ?? 0);

  const setGoal = async (goal) => {
    if (goal < 1 || goal > 50) return;
    setSaving(true);
    try {
      updateUser(await authApi.updateProfile({ weeklyGoal: goal }));
      await qc.invalidateQueries({ queryKey: ['stats', 'goals'] });
      toast.success(`Weekly goal set to ${goal}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (isPending)
    return (
      <>
        <PageHeader title="Goals" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        </div>
      </>
    );
  if (isError)
    return (
      <GlassCard>
        <ErrorState error={error} onRetry={refetch} />
      </GlassCard>
    );

  const goal = data.weeklyGoal;
  return (
    <>
      <PageHeader title="Goals" description="Consistency beats bursts — set a weekly target and keep the streak going" />
      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard strong className="flex flex-col items-center p-6 text-center">
          <div className="relative">
            <ProgressRing value={data.progress} />
            <div className="absolute inset-0 grid place-items-center">
              <div>
                <p className="font-display text-4xl font-extrabold text-slate-900 tabular dark:text-white">{progress}%</p>
                <p className="text-xs text-slate-500">
                  {data.thisWeek} / {goal} this week
                </p>
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            {data.remaining === 0 ? '🎉 Goal reached for this week!' : `${data.remaining} more application${data.remaining === 1 ? '' : 's'} to hit your goal`}
          </p>
          <div className="mt-5 flex items-center gap-3" role="group" aria-label="Weekly goal">
            <Button variant="secondary" size="icon" onClick={() => setGoal(goal - 1)} disabled={saving || goal <= 1} aria-label="Decrease weekly goal">
              <Minus className="size-4" aria-hidden="true" />
            </Button>
            <div className="min-w-20">
              <p className="font-display text-2xl font-bold text-slate-900 tabular dark:text-white">{goal}</p>
              <p className="text-[11px] text-slate-500">per week</p>
            </div>
            <Button variant="secondary" size="icon" onClick={() => setGoal(goal + 1)} disabled={saving || goal >= 50} aria-label="Increase weekly goal">
              <Plus className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </GlassCard>

        <div className="grid gap-6 lg:col-span-2">
          <div className="grid gap-6 sm:grid-cols-3">
            <GlassCard className="p-5">
              <Flame className="size-6 text-orange-500" aria-hidden="true" />
              <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular dark:text-white">{data.streak}</p>
              <p className="text-sm text-slate-500">week streak</p>
            </GlassCard>
            <GlassCard className="p-5">
              <Trophy className="size-6 text-amber-500" aria-hidden="true" />
              <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular dark:text-white">{data.bestWeek}</p>
              <p className="text-sm text-slate-500">best week (12 wks)</p>
            </GlassCard>
            <GlassCard className="p-5">
              <Target className="size-6 text-indigo-500" aria-hidden="true" />
              <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular dark:text-white">
                {data.weeks.filter((w) => w.met).length}/12
              </p>
              <p className="text-sm text-slate-500">weeks on target</p>
            </GlassCard>
          </div>
          <GlassCard className="p-5">
            <CardHeader title="Last 12 weeks" description={`Goal: ${goal} per week${user?.name ? ` · keep going, ${user.name.split(' ')[0]}` : ''}`} />
            <HatchedBars
              height={150}
              color="#ea580c"
              showValues={false}
              data={data.weeks.map((w) => ({ label: formatDate(w.weekStart, 'd/M'), value: w.count }))}
              ariaLabel={`Weekly applications: ${data.weeks.map((w) => w.count).join(', ')}`}
            />
            <div className="mt-3 flex gap-1" aria-hidden="true">
              {data.weeks.map((w) => (
                <span key={w.weekStart} className={`h-1.5 flex-1 rounded-full ${w.met ? 'bg-emerald-500' : 'bg-slate-900/10 dark:bg-white/10'}`} />
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">Green = goal met that week</p>
          </GlassCard>
        </div>
      </div>
    </>
  );
}
