import { useEffect, useRef } from 'react';

const isTyping = (el) =>
  el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

/**
 * useHotkeys({ n: fn, '/': fn, 'mod+k': fn })
 * Single keys are ignored while typing in a field or when a dialog is open; "mod+" combos always fire.
 */
export function useHotkeys(map) {
  const mapRef = useRef(map);
  mapRef.current = map;

  useEffect(() => {
    const onKeyDown = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = (mod ? 'mod+' : '') + e.key.toLowerCase();
      const handler = mapRef.current[key];
      if (!handler) return;
      if (!mod && (isTyping(document.activeElement) || document.querySelector('[role="dialog"]'))) return;
      if (!mod && (e.altKey || e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      handler(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
