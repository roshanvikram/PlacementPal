import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme.js';
import { Button } from '../ui/Button.jsx';
import { UserMenu } from './UserMenu.jsx';
import { NotificationBell } from './NotificationBell.jsx';
import { Logo } from './Logo.jsx';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export function Topbar({ onOpenPalette }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="glass sticky top-3 z-30 flex h-16 min-w-0 items-center gap-2 px-3 sm:top-4 sm:gap-3 sm:px-4">
      <div className="shrink-0 md:hidden">
        <Logo showText={false} />
      </div>
      <button
        type="button"
        onClick={onOpenPalette}
        className="flex h-10 min-w-0 flex-1 items-center gap-2.5 sm:max-w-md rounded-xl border border-slate-200/70 bg-white/60 px-3 text-sm text-slate-400 transition hover:border-indigo-300 hover:bg-white/80 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-indigo-400/40"
        aria-label="Search applications and commands"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">
          <span className="sm:hidden">Search…</span>
          <span className="hidden sm:inline">Search companies, roles, pages…</span>
        </span>
        <kbd className="ml-auto hidden rounded-md border border-slate-200 bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 sm:inline dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
          {isMac ? '⌘' : 'Ctrl'} K
        </kbd>
      </button>
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
        </Button>
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}
