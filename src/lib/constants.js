export const PRIORITIES = {
  high: {
    id: 'high',
    label: 'High',
    badgeClass:
      'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    dotClass: 'bg-rose-500',
    rank: 0,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    badgeClass:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    dotClass: 'bg-amber-500',
    rank: 1,
  },
  low: {
    id: 'low',
    label: 'Low',
    badgeClass:
      'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    dotClass: 'bg-sky-500',
    rank: 2,
  },
};

export const PRIORITY_LIST = [PRIORITIES.high, PRIORITIES.medium, PRIORITIES.low];

export const CATEGORY_COLORS = {
  emerald: {
    label: 'Emerald',
    chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  blue: {
    label: 'Blue',
    chip: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
    dot: 'bg-blue-500',
  },
  violet: {
    label: 'Violet',
    chip: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20',
    dot: 'bg-violet-500',
  },
  amber: {
    label: 'Amber',
    chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
    dot: 'bg-amber-500',
  },
  rose: {
    label: 'Rose',
    chip: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
    dot: 'bg-rose-500',
  },
  cyan: {
    label: 'Cyan',
    chip: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/20',
    dot: 'bg-cyan-500',
  },
};

export const DEFAULT_CATEGORIES = [
  { id: 'cat-study', name: 'Study', color: 'violet' },
  { id: 'cat-coding', name: 'Coding', color: 'emerald' },
  { id: 'cat-personal', name: 'Personal', color: 'blue' },
  { id: 'cat-project', name: 'Project', color: 'amber' },
];

export function getCategoryColor(categories, categoryName) {
  const found = categories.find(
    (c) => c.name.toLowerCase() === String(categoryName || '').toLowerCase()
  );
  return CATEGORY_COLORS[found?.color] || CATEGORY_COLORS.blue;
}
