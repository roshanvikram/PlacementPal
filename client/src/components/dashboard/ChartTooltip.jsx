// Glass-styled tooltip for recharts.
export function ChartTooltip({ active, payload, label, formatLabel, unit = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong !rounded-xl px-3 py-2 text-xs">
      {label !== undefined && (
        <p className="mb-1 font-medium text-slate-500 dark:text-slate-400">{formatLabel ? formatLabel(label) : label}</p>
      )}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <span className="size-2 rounded-full" style={{ background: p.payload?.fill ?? p.color }} />
          {p.name}: <span className="tabular">{p.value}{unit}</span>
        </p>
      ))}
    </div>
  );
}
