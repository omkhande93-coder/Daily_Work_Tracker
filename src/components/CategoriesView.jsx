import { useState } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';
import { CATEGORY_COLORS } from '../lib/constants';

const COLOR_KEYS = Object.keys(CATEGORY_COLORS);

export default function CategoriesView({
  categories,
  tasks,
  onAddCategory,
  onRemoveCategory,
}) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('emerald');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || submitting) return;
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      return;
    }
    setSubmitting(true);
    try {
      await onAddCategory(trimmed, color);
      setName('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 pb-24 md:pb-10">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Categories
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Organize your daily work into focused buckets and track completion per
          category.
        </p>
      </div>

      {/* Add Category form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New category name (e.g., Fitness, Writing)"
            className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50"
          />
          <button
            type="submit"
            disabled={!name.trim() || submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-semibold px-4 py-2.5 text-sm transition-colors cursor-pointer shrink-0"
          >
            <FolderPlus className="h-4 w-4" />
            Add Category
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 mr-1">
            Color:
          </span>
          {COLOR_KEYS.map((key) => {
            const c = CATEGORY_COLORS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setColor(key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                  color === key
                    ? c.chip + ' ring-1 ring-current'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${c.dot}`} />
                {c.label}
              </button>
            );
          })}
        </div>
      </form>

      {/* Categories grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {categories.map((cat) => {
          const style = CATEGORY_COLORS[cat.color] || CATEGORY_COLORS.blue;
          const catTasks = tasks.filter(
            (t) => t.category?.toLowerCase() === cat.name.toLowerCase()
          );
          const completed = catTasks.filter((t) => t.completed).length;
          const pct =
            catTasks.length > 0
              ? Math.round((completed / catTasks.length) * 100)
              : 0;

          return (
            <div
              key={cat.id}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`h-3 w-3 rounded-full ${style.dot}`} />
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {cat.name}
                  </h3>
                </div>
                {categories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveCategory(cat.id)}
                    aria-label={`Remove ${cat.name}`}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1.5">
                  <span>
                    {completed}/{catTasks.length} completed
                  </span>
                  <span className="font-medium tabular-nums">{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${style.dot} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
