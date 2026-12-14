import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Lets any part of the app (topbar, N shortcut, empty states) open the
// "Add application" modal, which is rendered once in AppShell.
const QuickAddContext = createContext(null);

export function QuickAddProvider({ children }) {
  const [state, setState] = useState({ open: false, defaults: undefined });
  const openQuickAdd = useCallback((defaults) => setState({ open: true, defaults }), []);
  const closeQuickAdd = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const value = useMemo(() => ({ ...state, openQuickAdd, closeQuickAdd }), [state, openQuickAdd, closeQuickAdd]);
  return <QuickAddContext.Provider value={value}>{children}</QuickAddContext.Provider>;
}

export function useQuickAdd() {
  const ctx = useContext(QuickAddContext);
  if (!ctx) throw new Error('useQuickAdd must be used inside <QuickAddProvider>');
  return ctx;
}
