import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { formatDate } from '../../lib/format.js';
import { ChartTooltip } from '../dashboard/ChartTooltip.jsx';

export function StepChart({ data, color = '#ec4899', height = 160 }) {
  return (
    <div style={{ height }} role="img" aria-label="Weekly applications step chart">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="stepFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="weekStart" hide />
          <Tooltip content={<ChartTooltip formatLabel={(v) => `Week of ${formatDate(v, 'd MMM')}`} />} cursor={{ stroke: color, strokeOpacity: 0.3 }} />
          <Area type="stepAfter" dataKey="count" name="Applications" stroke={color} strokeWidth={2.5} fill="url(#stepFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
