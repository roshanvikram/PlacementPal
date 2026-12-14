// Enums mirror server/src/models/constants.js.
export const STATUSES = ['Wishlist', 'Applied', 'OA', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
export const TYPES = ['Internship', 'Full-time', 'Internship+PPO'];
export const SOURCES = ['Campus', 'LinkedIn', 'Referral', 'Company Site', 'Other'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const COMPENSATION_UNITS = [
  { value: 'LPA', label: 'LPA (per year)' },
  { value: 'per_month', label: 'per month (stipend)' },
];
export const ROUND_TYPES = ['Aptitude', 'Coding', 'Technical', 'Group Discussion', 'Managerial', 'HR', 'Other'];
export const ROUND_RESULTS = ['Pending', 'Cleared', 'Not Cleared'];

// Full class strings (not built dynamically) so Tailwind can find them.
export const STATUS_META = {
  Wishlist: {
    label: 'Wishlist',
    dot: 'bg-slate-400',
    badge: 'bg-slate-500/12 text-slate-700 ring-slate-500/25 dark:text-slate-300',
    hex: '#94a3b8',
  },
  Applied: {
    label: 'Applied',
    dot: 'bg-sky-500',
    badge: 'bg-sky-500/12 text-sky-700 ring-sky-500/25 dark:text-sky-300',
    hex: '#0ea5e9',
  },
  OA: {
    label: 'OA / Test',
    dot: 'bg-amber-500',
    badge: 'bg-amber-500/12 text-amber-700 ring-amber-500/25 dark:text-amber-300',
    hex: '#f59e0b',
  },
  Interview: {
    label: 'Interview',
    dot: 'bg-violet-500',
    badge: 'bg-violet-500/12 text-violet-700 ring-violet-500/25 dark:text-violet-300',
    hex: '#8b5cf6',
  },
  Offer: {
    label: 'Offer',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300',
    hex: '#10b981',
  },
  Rejected: {
    label: 'Rejected',
    dot: 'bg-rose-500',
    badge: 'bg-rose-500/12 text-rose-700 ring-rose-500/25 dark:text-rose-300',
    hex: '#f43f5e',
  },
  Withdrawn: {
    label: 'Withdrawn',
    dot: 'bg-zinc-400',
    badge: 'bg-zinc-500/12 text-zinc-700 ring-zinc-500/25 dark:text-zinc-300',
    hex: '#71717a',
  },
};

export const ROUND_RESULT_META = {
  Pending: { node: 'bg-amber-400 ring-amber-400/30', badge: STATUS_META.OA.badge },
  Cleared: { node: 'bg-emerald-500 ring-emerald-500/30', badge: STATUS_META.Offer.badge },
  'Not Cleared': { node: 'bg-rose-500 ring-rose-500/30', badge: STATUS_META.Rejected.badge },
};

export const PRIORITY_META = {
  Low: 'text-slate-400',
  Medium: 'text-amber-500',
  High: 'text-rose-500',
};

// Neutral categorical palette for non-status charts (source, type).
export const CHART_COLORS = ['#6366f1', '#38bdf8', '#f472b6', '#f59e0b', '#10b981', '#a78bfa'];
