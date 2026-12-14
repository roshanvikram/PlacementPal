import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDate } from '../../lib/format.js';
import { ChartTooltip } from './ChartTooltip.jsx';

export function ActivityChart({ data = [] }) {
  return (
    <div className="h-56 w-full" role="img" aria-label={`Applications per week for the last ${data.length} weeks`}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="activityFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 6" stroke="currentColor" className="text-slate-300/60 dark:text-white/10" />
          <XAxis
            dataKey="weekStart"
            tickFormatter={(v) => formatDate(v, 'd MMM')}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: 'currentColor' }}
            className="text-slate-400"
            interval="preserveStartEnd"
          />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'currentColor' }} className="text-slate-400" />
          <Tooltip
            content={<ChartTooltip formatLabel={(v) => `Week of ${formatDate(v, 'd MMM')}`} />}
            cursor={{ stroke: '#6366f1', strokeOpacity: 0.3 }}
          />
          <Area type="monotone" dataKey="count" name="Applications" stroke="#6366f1" strokeWidth={2.5} fill="url(#activityFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
