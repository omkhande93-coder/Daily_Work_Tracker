import { Flame } from 'lucide-react';
import { formatDisplayDate, getTodayKey } from '../lib/dates';

export default function ProgressCard({ completedCount, totalCount, streak }) {
  const percentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
            Today
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {formatDisplayDate(getTodayKey())}
          </h2>
        </div>

        {/* Streak chip (especially handy on mobile where sidebar is hidden) */}
        <div
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border shrink-0 ${
            streak > 0
              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>{streak}d streak</span>
        </div>
      </div>

      {/* Progress label */}
      <div className="flex items-baseline justify-between text-sm mb-2">
        <span className="font-medium text-zinc-700 dark:text-zinc-300">
          <span className="text-zinc-900 dark:text-zinc-100 font-semibold">
            {completedCount}/{totalCount}
          </span>{' '}
          completed
        </span>
        <span className="text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
          {percentage}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden border border-zinc-200/70 dark:border-zinc-800/80">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
