import { Check, Pencil, Trash2 } from 'lucide-react';
import { getCategoryColor, PRIORITIES } from '../lib/constants';

export default function TaskItem({
  task,
  categories,
  onToggle,
  onEdit,
  onDelete,
}) {
  const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
  const catStyle = getCategoryColor(categories, task.category);

  return (
    <div
      className={`group animate-task-enter flex items-start gap-3 sm:gap-3.5 rounded-2xl border p-3.5 sm:p-4 transition-all duration-200 ${
        task.completed
          ? 'border-zinc-200/70 dark:border-zinc-800/60 bg-zinc-50/70 dark:bg-zinc-950/50'
          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'
      }`}
    >
      {/* Large touch-friendly checkbox */}
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={
          task.completed
            ? `Mark "${task.title}" incomplete`
            : `Mark "${task.title}" complete`
        }
        className="mt-0.5 flex h-7 w-7 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
      >
        <span
          className={`flex h-6 w-6 sm:h-5 sm:w-5 items-center justify-center rounded-full border transition-all duration-200 ${
            task.completed
              ? 'bg-emerald-500 border-emerald-500 text-zinc-950 animate-check-pop'
              : 'border-zinc-300 dark:border-zinc-600 hover:border-emerald-500 dark:hover:border-emerald-400 bg-transparent'
          }`}
        >
          {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </span>
      </button>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm sm:text-[15px] font-medium leading-snug break-words transition-all duration-200 ${
            task.completed
              ? 'line-through text-zinc-400 dark:text-zinc-500'
              : 'text-zinc-900 dark:text-zinc-100'
          }`}
        >
          {task.title}
        </p>

        {task.notes && (
          <p
            className={`mt-1 text-xs leading-relaxed break-words ${
              task.completed
                ? 'text-zinc-400 dark:text-zinc-600'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {task.notes}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {/* Priority badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
              task.completed
                ? 'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 bg-transparent'
                : priority.badgeClass
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                task.completed ? 'bg-zinc-400 dark:bg-zinc-600' : priority.dotClass
              }`}
            />
            {priority.label}
          </span>

          {/* Category tag */}
          {task.category && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                task.completed
                  ? 'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 bg-transparent'
                  : catStyle.chip
              }`}
            >
              {task.category}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete "${task.title}"`}
            className="p-2 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
