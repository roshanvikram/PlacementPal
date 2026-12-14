import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

// Animates a number from 0 (or the previous value) to `value`.
export function useCountUp(value, { duration = 0.9, decimals = 0 } = {}) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      return undefined;
    }
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Number(v.toFixed(decimals))),
    });
    return () => controls.stop();
  }, [value, duration, decimals, reduce]);

  return display;
}
