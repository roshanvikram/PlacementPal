import { memo } from 'react';
import { Bookmark, BookmarkCheck, CalendarClock, CheckCircle2, MapPin, ShieldAlert } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { CompanyAvatar } from '../ui/CompanyAvatar.jsx';
import { MatchRing, ChanceBar } from './MatchRing.jsx';
import { countdown, formatCTC } from '../../lib/format.js';
import { cn } from '../../lib/cn.js';

export const OpeningCard = memo(function OpeningCard({ opening: o, onOpen, onApply, onToggleSave, applying }) {
  const due = o.deadline ? countdown(o.deadline) : null;
  const matched = new Set(o.matchedSkills);
  return (
    <GlassCard hover className="flex h-full flex-col p-4">
      <div className="flex items-start gap-3">
        <CompanyAvatar name={o.company} className="size-11" />
        <button type="button" onClick={() => onOpen(o)} className="min-w-0 flex-1 text-left">
          <p className="truncate font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300">{o.role}</p>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">
            {o.company} · {o.sector}
          </p>
        </button>
        <MatchRing value={o.match} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
        <Badge>{o.type}</Badge>
        <Badge>{formatCTC(o.ctc, o.compensationUnit)}</Badge>
        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <MapPin className="size-3.5" aria-hidden="true" /> {o.location}
          {o.mode !== 'On-site' && o.location !== 'Remote' ? ` · ${o.mode}` : ''}
        </span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-1" aria-label="Required skills">
        {o.skills.map((s) => (
          <li key={s} className={cn('rounded-md px-1.5 py-0.5 text-[11px] font-medium', matched.has(s) ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-slate-900/5 text-slate-500 dark:bg-white/5 dark:text-slate-400')}>
            {matched.has(s) && <span className="sr-only">You have </span>}
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-3">
        <p className="mb-1 text-[11px] font-medium tracking-wide text-slate-400 uppercase">Interview chance</p>
        <ChanceBar value={o.chance} />
      </div>

      {!o.eligible && (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400">
          <ShieldAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" /> {o.eligibilityReasons[0]}
        </p>
      )}

      <div className="mt-auto flex items-center gap-2 pt-4">
        {due && (
          <span className={cn('flex items-center gap-1 text-xs', due.urgent ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400')}>
            <CalendarClock className="size-3.5" aria-hidden="true" /> Closes {due.label}
          </span>
        )}
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => onToggleSave(o)} aria-label={o.saved ? `Remove ${o.role} at ${o.company} from saved` : `Save ${o.role} at ${o.company}`} aria-pressed={o.saved}>
            {o.saved ? <BookmarkCheck className="size-4 text-indigo-500" aria-hidden="true" /> : <Bookmark className="size-4" aria-hidden="true" />}
          </Button>
          {o.applicationId ? (
            <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" aria-hidden="true" /> Applied
            </Badge>
          ) : (
            <Button size="sm" onClick={() => onApply(o)} loading={applying} aria-label={`Apply to ${o.role} at ${o.company}`}>
              Apply
            </Button>
          )}
        </div>
      </div>
    </GlassCard>
  );
});
