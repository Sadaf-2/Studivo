import { Menu, Bell } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '@/hooks/useAuth';

export default function Topbar({ onMenuClick, title }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-20 h-16 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden btn-ghost rounded-lg p-1.5" aria-label="Open menu">
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-display font-bold text-lg sm:text-xl">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        <button className="btn-ghost rounded-xl relative p-2">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
        </button>
        <ThemeToggle />
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-sm font-semibold">
          {(user?.name || '?').charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
