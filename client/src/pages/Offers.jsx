import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, Check, MapPin, Scale } from 'lucide-react';
import { useApplications } from '../hooks/useApplications.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard, CardHeader } from '../components/ui/GlassCard.jsx';
import { StatusBadge, Badge } from '../components/ui/Badge.jsx';
import { CompanyAvatar } from '../components/ui/CompanyAvatar.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { HatchedBars } from '../components/charts/HatchedBars.jsx';
import { formatCTC, formatDate } from '../lib/format.js';
import { cn } from '../lib/cn.js';

// Put stipends and CTCs on one scale: yearly lakhs (₹/month × 12 ÷ 1,00,000).
export const annualLPA = (app) => {
  if (app.ctc == null) return null;
  return app.compensationUnit === 'per_month' ? (app.ctc * 12) / 100000 : app.ctc;
};

const ROWS = [
  ['Compensation', (a) => formatCTC(a.ctc, a.compensationUnit)],
  ['Yearly (LPA)', (a) => (annualLPA(a) == null ? '—' : `₹${annualLPA(a).toFixed(1)} L`)],
  ['Type', (a) => a.type],
  ['Location', (a) => a.location || '—'],
  ['Source', (a) => a.source],
  ['Applied on', (a) => formatDate(a.appliedOn)],
  ['Priority', (a) => a.priority],
];

export default function Offers() {
  const [scope, setScope] = useState('Offer');
  const statuses = scope === 'Offer' ? ['Offer'] : ['Offer', 'Interview'];
  const query = useApplications({ status: statuses, limit: 200, sort: '-ctc' });
  const apps = useMemo(() => query.data?.items ?? [], [query.data]);
  const [hidden, setHidden] = useState(() => new Set());

  const compared = apps.filter((a) => !hidden.has(a.id));
  const best = compared.reduce((top, a) => ((annualLPA(a) ?? -1) > (annualLPA(top) ?? -1) ? a : top), compared[0]);
  const toggle = (id) =>
    setHidden((h) => {
      const next = new Set(h);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <>
      <PageHeader
        title="Compare offers"
        description="Side by side, with stipends converted to yearly LPA"
        actions={
          <SegmentedControl
            id="offer-scope"
            label="Include"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'Offer', label: 'Offers' },
              { value: 'Both', label: '+ Interviewing' },
            ]}
          />
        }
      />
      <QueryState
        query={query}
        isEmpty={apps.length === 0}
        empty={{
          icon: Scale,
          title: 'No offers to compare yet',
          description: 'Move an application to “Offer” and it shows up here. Switch to “+ Interviewing” to compare what’s still in play.',
        }}
      >
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose which to compare">
          {apps.map((a) => {
            const on = !hidden.has(a.id);
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(a.id)}
                className={cn(
                  'flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition',
                  on ? 'border-indigo-400/60 bg-indigo-500/10 text-indigo-700 dark:text-indigo-200' : 'border-slate-300/60 text-slate-500 dark:border-white/10'
                )}
              >
                {on && <Check className="size-3.5" aria-hidden="true" />} {a.company}
              </button>
            );
          })}
        </div>

        {compared.length > 0 && (
          <GlassCard className="mb-6 p-5">
            <CardHeader title="Yearly compensation" description="Highest is highlighted" />
            <HatchedBars
              height={160}
              color="#7c3aed"
              highlight={compared.indexOf(best)}
              data={compared.map((a) => ({ label: a.company, value: Math.round((annualLPA(a) ?? 0) * 10) / 10 }))}
              formatValue={(v) => `₹${v}L`}
              ariaLabel={compared.map((a) => `${a.company} ${annualLPA(a) ?? 0} LPA`).join(', ')}
            />
          </GlassCard>
        )}

        <div className="-mx-3 overflow-x-auto px-3 pb-2 sm:-mx-4 sm:px-4">
          <div className="grid min-w-max auto-cols-[260px] grid-flow-col gap-4">
            {compared.map((a, i) => (
              <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <GlassCard strong className={cn('relative h-full p-5', a === best && 'ring-2 ring-violet-500/60')}>
                  {a === best && (
                    <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 px-2.5 py-1 text-xs font-semibold text-white shadow">
                      <Award className="size-3.5" aria-hidden="true" /> Highest pay
                    </span>
                  )}
                  <Link to={`/applications/${a.id}`} className="flex items-center gap-3">
                    <CompanyAvatar name={a.company} className="size-11" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900 hover:underline dark:text-white">{a.company}</p>
                      <p className="truncate text-sm text-slate-500">{a.role}</p>
                    </div>
                  </Link>
                  <div className="mt-3 flex gap-1.5">
                    <StatusBadge status={a.status} />
                    {a.location && (
                      <Badge>
                        <MapPin className="size-3" aria-hidden="true" /> {a.location}
                      </Badge>
                    )}
                  </div>
                  <dl className="mt-4 divide-y divide-slate-900/5 text-sm dark:divide-white/10">
                    {ROWS.map(([label, get]) => (
                      <div key={label} className="flex justify-between gap-3 py-2">
                        <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
                        <dd className="text-right font-medium text-slate-900 tabular dark:text-white">{get(a)}</dd>
                      </div>
                    ))}
                  </dl>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </QueryState>
    </>
  );
}
