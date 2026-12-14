import { motion } from 'framer-motion';

/** Columns of dots — each column is a value (e.g. a week). The last column is highlighted. */
export function DotMatrix({ data = [], rows = 6, color = '#10b981', className }) {
  const max = Math.max(...data, 1);
  return (
    <div className={className} aria-hidden="true">
      <div className="flex items-end gap-[3px]">
        {data.map((v, col) => {
          const filled = v === 0 ? 0 : Math.max(1, Math.round((v / max) * rows));
          const last = col === data.length - 1;
          return (
            <div key={col} className="flex flex-col-reverse gap-[3px]">
              {Array.from({ length: rows }, (_, r) => (
                <motion.span
                  key={r}
                  className="block size-[5px] rounded-full"
                  style={{ background: r < filled ? color : 'currentColor', opacity: r < filled ? (last ? 1 : 0.55) : 0.12 }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: col * 0.03 + r * 0.02, duration: 0.25 }}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
