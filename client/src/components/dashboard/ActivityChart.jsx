import { HatchedBars } from '../charts/HatchedBars.jsx';
import { formatDate } from '../../lib/format.js';

/** 8-week activity: hatched bars, with the current week drawn solid. */
export function ActivityChart({ data = [] }) {
  return (
    <HatchedBars
      height={150}
      data={data.map((w) => ({ label: formatDate(w.weekStart, 'd MMM'), value: w.count }))}
      ariaLabel={`Applications per week for the last ${data.length} weeks: ${data.map((w) => w.count).join(', ')}`}
    />
  );
}
