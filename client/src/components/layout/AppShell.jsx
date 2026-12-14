import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar.jsx';
import { Topbar } from './Topbar.jsx';
import { MobileTabBar } from './MobileTabBar.jsx';
import { CommandPalette } from './CommandPalette.jsx';
import { useLocalStorage } from '../../hooks/useLocalStorage.js';
import { useHotkeys } from '../../hooks/useHotkeys.js';
import { useQuickAdd } from '../../context/QuickAddContext.jsx';
import { ApplicationFormModal } from '../applications/ApplicationFormModal.jsx';

export function AppShell() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useLocalStorage('pp-sidebar-collapsed', false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { open: quickAddOpen, defaults, openQuickAdd, closeQuickAdd } = useQuickAdd();

  useHotkeys({
    'mod+k': () => setPaletteOpen((o) => !o),
    n: () => openQuickAdd(),
  });

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="flex min-w-0 flex-1 flex-col px-3 pb-28 sm:px-4 md:pb-8">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} />
        <main id="main" className="mx-auto w-full max-w-[1280px] pt-6 sm:pt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <MobileTabBar />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ApplicationFormModal open={quickAddOpen} onClose={closeQuickAdd} defaults={defaults} />
    </div>
  );
}
