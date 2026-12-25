import {
  CalendarDays,
  CheckSquare,
  Cloud,
  Flame,
  FolderKanban,
  HardDrive,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', icon: CheckSquare },
  { id: 'history', label: 'History', icon: CalendarDays },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
];

export default function Sidebar({
  activeTab,
  onTabChange,
  streak,
  isDark,
  onToggleTheme,
  isSupabaseConfigured,
  user,
  onSignOut,
}) {
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 border-r border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0c0c0d] min-h-screen sticky top-0 h-screen px-4 py-6">
      {/* Brand */}
      <div className="flex items-center gap-3 px-2 mb-7">
        <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
          <CheckSquare className="h-5 w-5 text-emerald-500" />
        </div>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            DailyTrack
          </h1>
          <div className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            {isSupabaseConfigured ? (
              <>
                <Cloud className="h-3 w-3 text-emerald-500" />
                <span>Synced</span>
              </>
            ) : (
              <>
                <HardDrive className="h-3 w-3 text-amber-500" />
                <span>Local mode</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 flex-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100 border border-transparent'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Streak indicator */}
      <div className="mb-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-3 flex items-center gap-3">
        <div
          className={`h-9 w-9 rounded-lg flex items-center justify-center ${
            streak > 0
              ? 'bg-amber-500/15 text-amber-500'
              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
          }`}
        >
          <Flame className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">
            {streak} {streak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Daily streak
          </p>
        </div>
      </div>

      {/* Footer actions */}
      <div className="space-y-1.5 pt-3 border-t border-zinc-200 dark:border-zinc-800/80">
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            {isDark ? 'Dark mode' : 'Light mode'}
          </span>
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">
            Toggle
          </span>
        </button>

        {user && (
          <div className="pt-1.5">
            <p
              className="px-3 text-xs text-zinc-500 dark:text-zinc-400 truncate mb-1"
              title={user.email}
            >
              {user.email}
            </p>
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
