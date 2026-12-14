import { motion, useReducedMotion } from 'framer-motion';

// Layer 1: large blurred color blobs drifting slowly.
const BLOBS = [
  { color: '#6366F1', size: 620, top: '-12%', left: '-8%', x: [0, 80, -40, 0], y: [0, 60, 20, 0], duration: 26 },
  { color: '#8B5CF6', size: 520, top: '30%', left: '60%', x: [0, -70, 30, 0], y: [0, -50, 40, 0], duration: 30 },
  { color: '#38BDF8', size: 480, top: '60%', left: '-5%', x: [0, 60, 90, 0], y: [0, -40, -10, 0], duration: 24 },
  { color: '#F472B6', size: 420, top: '-10%', left: '70%', x: [0, -50, -90, 0], y: [0, 70, 30, 0], duration: 28 },
];

// Layer 3: outlined geometric shapes floating and slowly rotating (the "graphic design" layer).
const SHAPES = [
  { kind: 'ring', size: 180, top: '12%', left: '78%', duration: 40, rotate: 360 },
  { kind: 'square', size: 90, top: '68%', left: '84%', duration: 34, rotate: -360 },
  { kind: 'plus', size: 34, top: '22%', left: '46%', duration: 22, rotate: 180 },
  { kind: 'ring', size: 70, top: '78%', left: '30%', duration: 28, rotate: 360 },
  { kind: 'dots', size: 120, top: '40%', left: '4%', duration: 36, rotate: 0 },
  { kind: 'arc', size: 260, top: '55%', left: '52%', duration: 60, rotate: 360 },
  { kind: 'plus', size: 22, top: '86%', left: '64%', duration: 18, rotate: -180 },
];

function Shape({ kind, size }) {
  const stroke = 'currentColor';
  if (kind === 'ring')
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="none" stroke={stroke} strokeWidth="1.2" strokeDasharray="2 5" />
        <circle cx="50" cy="4" r="3" fill={stroke} />
      </svg>
    );
  if (kind === 'square')
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <rect x="6" y="6" width="88" height="88" rx="22" fill="none" stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  if (kind === 'plus')
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M12 2v20M2 12h20" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  if (kind === 'arc')
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <path d="M10 50a40 40 0 0 1 80 0" fill="none" stroke={stroke} strokeWidth="0.8" />
      </svg>
    );
  // dots grid
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {Array.from({ length: 25 }, (_, i) => (
        <circle key={i} cx={10 + (i % 5) * 20} cy={10 + Math.floor(i / 5) * 20} r="2" fill={stroke} />
      ))}
    </svg>
  );
}

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function AuroraBackground() {
  const reduce = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((b) => (
        <motion.div
          key={b.color}
          className="absolute rounded-full opacity-35 blur-[110px] dark:opacity-25"
          style={{ width: b.size, height: b.size, top: b.top, left: b.left, background: b.color }}
          animate={reduce ? undefined : { x: b.x, y: b.y }}
          transition={{ duration: b.duration, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* Layer 2: a fine blueprint grid that slowly pans, faded out toward the edges */}
      <motion.div
        className="absolute inset-[-64px] text-indigo-900/[0.06] dark:text-white/[0.05]"
        style={{
          backgroundImage:
            'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)',
        }}
        animate={reduce ? undefined : { x: [0, 64], y: [0, 64] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      />

      {SHAPES.map((s, i) => (
        <motion.div
          key={i}
          className="absolute text-indigo-500/25 dark:text-indigo-200/15"
          style={{ top: s.top, left: s.left }}
          animate={reduce ? undefined : { y: [0, -18, 0], rotate: s.rotate }}
          transition={{
            y: { duration: s.duration / 3, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: s.duration, repeat: Infinity, ease: 'linear' },
          }}
        >
          <Shape kind={s.kind} size={s.size} />
        </motion.div>
      ))}

      <div className="absolute inset-0 opacity-[0.035] mix-blend-overlay dark:opacity-[0.06]" style={{ backgroundImage: NOISE }} />
    </div>
  );
}
