import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Flame,
} from 'lucide-react';
import {
  formatMonthYear,
  formatShortDate,
  getCalendarDays,
  getTodayKey,
} from '../lib/dates';
import { getCategoryColor, PRIORITIES } from '../lib/constants';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HistoryView({ tasks, categories, streak }) {
  const today = new Date();
  const todayKey = getTodayKey();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  // Group tasks by due_date for fast calendar lookup
  const tasksByDate = useMemo(() => {
    const map = {};
    for (const task of tasks) {
      if (!task.due_date) continue;
      if (!map[task.due_date]) map[task.due_date] = [];
      map[task.due_date].push(task);
    }
    return map;
  }, [tasks]);

  const calendarDays = useMemo(
    () => getCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const selectedTasks = tasksByDate[selectedDateKey] || [];
  const selectedDone = selectedTasks.filter((t) => t.completed);
  const selectedPending = selectedTasks.filter((t) => !t.completed);
  const selectedPct =
    selectedTasks.length > 0
      ? Math.round((selectedDone.length / selectedTasks.length) * 100)
      : 0;

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-5 pb-24 md:pb-10">
      {/* Header + Streak banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            History & Streak
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Click any date to compare what you planned vs. completed.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 self-start sm:self-center">
          <Flame className="h-5 w-5 text-amber-500" />
          <div>
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300 leading-tight">
              {streak} {streak === 1 ? 'Day' : 'Days'} Streak
            </p>
            <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80">
              At least 1 task/day
            </p>
          </div>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {formatMonthYear(viewYear, viewMonth)}
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                setSelectedDateKey(todayKey);
              }}
              className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-xs font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              className="text-center text-[11px] font-medium uppercase tracking-wider text-zinc-400 py-1"
            >
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((cell) => {
            const dayTasks = tasksByDate[cell.dateKey] || [];
            const doneCount = dayTasks.filter((t) => t.completed).length;
            const total = dayTasks.length;
            const allDone = total > 0 && doneCount === total;
            const someDone = doneCount > 0 && doneCount < total;
            const isSelected = cell.dateKey === selectedDateKey;
            const isToday = cell.dateKey === todayKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                className={`relative flex flex-col items-center justify-center rounded-xl py-2.5 sm:py-3 text-sm transition-all cursor-pointer border ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                    : isToday
                    ? 'border-zinc-400 dark:border-zinc-600 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-medium'
                    : 'border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
                } ${!cell.isCurrentMonth ? 'opacity-35' : ''}`}
              >
                <span>{cell.day}</span>
                <span className="mt-1 flex items-center gap-0.5 h-1.5">
                  {total > 0 && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        allDone
                          ? 'bg-emerald-500'
                          : someDone
                          ? 'bg-amber-500'
                          : 'bg-zinc-400 dark:bg-zinc-600'
                      }`}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            All completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Partially completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-600" />
            Planned only
          </span>
        </div>
      </div>

      {/* Selected Day Breakdown */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {formatShortDate(selectedDateKey)}
              {selectedDateKey === todayKey && (
                <span className="ml-2 text-xs font-medium text-emerald-500">
                  (Today)
                </span>
              )}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {selectedTasks.length > 0
                ? `${selectedDone.length}/${selectedTasks.length} completed · ${selectedPct}%`
                : 'No tasks recorded for this day.'}
            </p>
          </div>
          {selectedTasks.length > 0 && (
            <div className="w-24 h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${selectedPct}%` }}
              />
            </div>
          )}
        </div>

        {selectedTasks.length > 0 && (
          <div className="space-y-4">
            {selectedDone.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed ({selectedDone.length})
                </p>
                {selectedDone.map((t) => {
                  const cat = getCategoryColor(categories, t.category);
                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-zinc-900/40 px-3.5 py-2.5"
                    >
                      <span className="text-sm text-zinc-500 dark:text-zinc-400 line-through truncate">
                        {t.title}
                      </span>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${cat.chip}`}
                      >
                        {t.category}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedPending.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Circle className="h-3.5 w-3.5" />
                  Unfinished ({selectedPending.length})
                </p>
                {selectedPending.map((t) => {
                  const priority = PRIORITIES[t.priority] || PRIORITIES.medium;
                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${priority.dotClass}`}
                        />
                        <span className="text-sm text-zinc-900 dark:text-zinc-100 truncate">
                          {t.title}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400">
                        {t.category}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
