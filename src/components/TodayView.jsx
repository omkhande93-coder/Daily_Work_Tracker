import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Sparkles } from 'lucide-react';
import ProgressCard from './ProgressCard';
import RolloverBanner from './RolloverBanner';
import QuickAddBar from './QuickAddBar';
import FilterBar from './FilterBar';
import TaskItem from './TaskItem';

export default function TodayView({
  todayTasks,
  yesterdayUnfinished,
  categories,
  streak,
  onAdd,
  onToggle,
  onEdit,
  onDelete,
  onMoveToToday,
  onMoveAllYesterdayToToday,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const completedTotal = useMemo(
    () => todayTasks.filter((t) => t.completed).length,
    [todayTasks]
  );

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return todayTasks.filter((task) => {
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && task.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${task.title} ${task.notes || ''} ${task.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [todayTasks, searchQuery, priorityFilter, categoryFilter]);

  const todoList = filteredTasks.filter((t) => !t.completed);
  const doneList = filteredTasks.filter((t) => t.completed);

  const isFiltered =
    searchQuery.trim() !== '' ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all';

  return (
    <div className="space-y-5 pb-36 md:pb-10">
      {/* Desktop quick-add bar fixed near the top of the Today view */}
      <div className="hidden md:block sticky top-0 z-10 -mx-1 px-1 pt-1 pb-2 bg-zinc-50/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md">
        <QuickAddBar categories={categories} onAdd={onAdd} variant="desktop" />
      </div>

      {/* Progress & Today's Date */}
      <ProgressCard
        completedCount={completedTotal}
        totalCount={todayTasks.length}
        streak={streak}
      />

      {/* Rollover banner for unfinished tasks from yesterday */}
      <RolloverBanner
        tasks={yesterdayUnfinished}
        onMoveToToday={onMoveToToday}
        onMoveAllToToday={onMoveAllYesterdayToToday}
        onDelete={onDelete}
      />

      {/* Search & Filter */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        categories={categories}
      />

      {/* To Do Today section */}
      <section aria-label="To Do Today" className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Circle className="h-4 w-4 text-zinc-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              To Do Today
            </h3>
          </div>
          <span className="text-xs font-medium tabular-nums text-zinc-400">
            {todoList.length}
          </span>
        </div>

        {todoList.length > 0 ? (
          <div className="space-y-2.5">
            {todoList.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                categories={categories}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/40 px-4 py-8 text-center">
            {isFiltered ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No pending tasks match your current filters.
              </p>
            ) : todayTasks.length > 0 ? (
              <div className="flex flex-col items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-500" />
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  All caught up for today!
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Every task planned for today is completed.
                </p>
              </div>
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No tasks yet. Add your first task to start tracking today!
              </p>
            )}
          </div>
        )}
      </section>

      {/* Done Today section */}
      {(doneList.length > 0 || !isFiltered) && (
        <section aria-label="Done Today" className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Done Today
              </h3>
            </div>
            <span className="text-xs font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
              {doneList.length}
            </span>
          </div>

          {doneList.length > 0 ? (
            <div className="space-y-2.5">
              {doneList.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  categories={categories}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          ) : (
            <p className="px-1 text-xs text-zinc-400 dark:text-zinc-600">
              Check off a task to move it here.
            </p>
          )}
        </section>
      )}

      {/* Mobile fixed bottom quick-add bar (above bottom navigation) */}
      <QuickAddBar categories={categories} onAdd={onAdd} variant="mobile" />
    </div>
  );
}
