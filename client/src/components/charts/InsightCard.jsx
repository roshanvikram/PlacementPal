import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useCountUp } from '../../hooks/useCountUp.js';

/** The one loud card on a page: vivid moving gradient, huge number. */
export function InsightCard({ label, value, suffix = '%', decimals = 0, caption, compact = false, className }) {
  const display = useCountUp(value, { decimals });
  return (
    <div className={`relative isolate overflow-hidden rounded-2xl p-5 text-white shadow-[0_20px_50px_-20px_rgba(99,102,241,0.7)] ${className ?? ''}`}>
      <motion.div
        className="absolute inset-[-40%] -z-10"
        style={{ background: 'conic-gradient(from 0deg at 50% 50%, #f97316, #f472b6, #8b5cf6, #38bdf8, #6366f1, #f97316)' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black/0 via-black/5 to-black/30" aria-hidden="true" />
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium backdrop-blur-md">
        <Sparkles className="size-3.5" aria-hidden="true" /> {label}
      </span>
      <p aria-label={`${label}: ${value}${suffix}`} className={`font-display ${compact ? 'mt-3 text-5xl' : 'mt-8 text-6xl'} leading-none font-extrabold tracking-tight tabular drop-shadow-sm`}>
        <span aria-hidden="true">{display}</span>
        <span aria-hidden="true" className="text-3xl">{suffix}</span>
      </p>
      {caption && <p className="mt-3 text-sm text-white/85">{caption}</p>}
    </div>
  );
}
