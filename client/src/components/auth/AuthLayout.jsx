import { motion } from 'framer-motion';
import { CalendarClock, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../layout/Logo.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import { CompanyAvatar } from '../ui/CompanyAvatar.jsx';

// Mock cards that gently bob on the art side of the auth pages.
const PREVIEW = [
  { company: 'Stripe', role: 'Software Engineer Intern', status: 'Interview', meta: 'Technical round · Thu 11:00', x: '8%', y: '14%', delay: 0 },
  { company: 'Atlassian', role: 'SDE 1 — Full-time', status: 'Offer', meta: '₹32 LPA · Bengaluru', x: '30%', y: '42%', delay: 1.2 },
  { company: 'Razorpay', role: 'Backend Intern + PPO', status: 'OA', meta: 'OA closes in 2 days', x: '4%', y: '68%', delay: 0.6 },
];

function PreviewCard({ company, role, status, meta, x, y, delay }) {
  return (
    <motion.div
      className="glass-strong absolute w-[300px] p-4"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: [0, -10, 0] }}
      transition={{
        opacity: { duration: 0.6, delay: delay * 0.3 },
        y: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay },
      }}
    >
      <div className="flex items-start gap-3">
        <CompanyAvatar name={company} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{company}</p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{role}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <CalendarClock className="size-3.5" aria-hidden="true" /> {meta}
      </p>
    </motion.div>
  );
}

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Link to="/" aria-label="PlacementPal home" className="w-fit">
          <Logo />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-strong w-full max-w-[420px] p-6 sm:p-8"
          >
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </motion.div>
        </div>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">{footer}</p>
      </div>

      <div className="relative hidden overflow-hidden lg:block" aria-hidden="true">
        <div className="absolute inset-4 rounded-[28px] bg-gradient-to-br from-indigo-500/25 via-violet-500/20 to-pink-400/25 ring-1 ring-white/40 dark:ring-white/10" />
        <div className="absolute inset-x-16 bottom-16">
          <p className="flex items-center gap-2 text-sm font-medium text-indigo-700 dark:text-indigo-300">
            <TrendingUp className="size-4" /> Your placement season, organised
          </p>
          <p className="mt-2 max-w-md font-display text-3xl leading-tight font-bold tracking-tight text-slate-900 dark:text-white">
            Every application, round and deadline — in one calm pipeline.
          </p>
        </div>
        {PREVIEW.map((card) => (
          <PreviewCard key={card.company} {...card} />
        ))}
      </div>
    </div>
  );
}
