import { CalendarDays, CheckSquare, FolderKanban } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', icon: CheckSquare },
  { id: 'history', label: 'History', icon: CalendarDays },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
];

export default function MobileNav({ activeTab, onTabChange }) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#0c0c0d]/95 backdrop-blur-md pb-safe">
      <div className="grid grid-cols-3">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
