import { motion, useReducedMotion } from 'framer-motion';

// Large blurred color blobs drifting slowly behind the glass surfaces.
const BLOBS = [
  { color: '#6366F1', size: 620, top: '-12%', left: '-8%', x: [0, 80, -40, 0], y: [0, 60, 20, 0], duration: 26 },
  { color: '#8B5CF6', size: 520, top: '30%', left: '60%', x: [0, -70, 30, 0], y: [0, -50, 40, 0], duration: 30 },
  { color: '#38BDF8', size: 480, top: '60%', left: '-5%', x: [0, 60, 90, 0], y: [0, -40, -10, 0], duration: 24 },
  { color: '#F472B6', size: 420, top: '-10%', left: '70%', x: [0, -50, -90, 0], y: [0, 70, 30, 0], duration: 28 },
];

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function AuroraBackground() {
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((b) => (
        <motion.div
          key={b.color}
          className="absolute rounded-full opacity-35 blur-[110px] dark:opacity-25"
          style={{ width: b.size, height: b.size, top: b.top, left: b.left, background: b.color }}
          animate={reduceMotion ? undefined : { x: b.x, y: b.y }}
          transition={{ duration: b.duration, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay dark:opacity-[0.05]" style={{ backgroundImage: NOISE }} />
    </div>
  );
}
