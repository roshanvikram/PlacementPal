export function Logo({ showText = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src="/favicon.svg" alt="" className="size-8 rounded-[10px] shadow-[0_6px_16px_-4px_rgba(99,102,241,0.6)]" />
      {showText && (
        <span className="font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-white">
          Placement<span className="text-indigo-500">Pal</span>
        </span>
      )}
    </div>
  );
}
