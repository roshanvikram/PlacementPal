import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { STATUSES, STATUS_META } from '../../lib/constants.js';
import { ChartTooltip } from './ChartTooltip.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';

export function StatusDonut({ byStatus, total }) {
  const data = STATUSES.map((s) => ({ name: STATUS_META[s].label, value: byStatus?.[s] ?? 0, fill: STATUS_META[s].hex })).filter(
    (d) => d.value > 0
  );

  if (!total) {
    return <EmptyState icon={PieIcon} title="No data yet" description="Your status breakdown appears once you add applications." />;
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-48 w-48 shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="100%" paddingAngle={2} stroke="none" cornerRadius={6}>
              {data.map((d) => (
                <Cell key={d.name} fill={d.fill} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-display text-3xl font-bold text-slate-900 tabular dark:text-white">{total}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">total</p>
          </div>
        </div>
      </div>
      <ul className="grid w-full grid-cols-1 gap-x-4 sm:grid-cols-1 xl:grid-cols-2 gap-y-2 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex min-w-0 items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.fill }} aria-hidden="true" />
            <span className="truncate text-slate-600 dark:text-slate-300">{d.name}</span>
            <span className="ml-auto font-semibold text-slate-900 tabular dark:text-white">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
