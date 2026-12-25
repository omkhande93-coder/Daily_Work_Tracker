import { ArrowRight, History, Trash2 } from 'lucide-react';
import { PRIORITIES } from '../lib/constants';

export default function RolloverBanner({
  tasks,
  onMoveToToday,
  onMoveAllToToday,
  onDelete,
}) {
  if (!tasks || tasks.length === 0) return null;

  return (
    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] dark:bg-amber-500/[0.07] p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
            Unfinished from Yesterday ({tasks.length})
          </h3>
        </div>
        {tasks.length > 1 && (
          <button
            type="button"
            onClick={onMoveAllToToday}
            className="text-xs font-medium text-amber-700 dark:text-amber-300 hover:underline cursor-pointer shrink-0"
          >
            Move all to Today
          </button>
        )}
      </div>

      <div className="space-y-2">
        {tasks.map((task) => {
          const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
          return (
            <div
              key={task.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-amber-500/15 bg-white/80 dark:bg-zinc-950/70 px-3.5 py-2.5"
            >
              <div className="min-w-0 flex items-center gap-2.5">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${priority.dotClass}`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {task.title}
                  </p>
                  {task.notes && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      {task.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => onMoveToToday(task.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 transition-colors cursor-pointer"
                >
                  Move to Today
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  aria-label={`Delete ${task.title}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-rose-500/40 hover:bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
