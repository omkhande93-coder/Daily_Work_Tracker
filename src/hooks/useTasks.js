import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createCategory,
  createTask,
  deleteCategory,
  deleteTask,
  fetchCategories,
  fetchTasks,
  updateTask,
} from '../lib/storage';
import { DEFAULT_CATEGORIES, PRIORITIES } from '../lib/constants';
import { calculateStreak, getTodayKey, getYesterdayKey } from '../lib/dates';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export function useTasks(userId) {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, onUndo = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, onUndo });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [loadedTasks, loadedCategories] = await Promise.all([
        fetchTasks(userId),
        fetchCategories(userId),
      ]);
      setTasks(loadedTasks);
      setCategories(loadedCategories);
    } catch (err) {
      setError(err.message || 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Realtime sync across phone & laptop when Supabase is configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !userId) return;

    const channel = supabase
      .channel(`dailytrack-sync-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setTasks((prev) =>
              prev.some((t) => t.id === payload.new.id)
                ? prev
                : [payload.new, ...prev]
            );
          } else if (payload.eventType === 'UPDATE') {
            setTasks((prev) =>
              prev.map((t) => (t.id === payload.new.id ? payload.new : t))
            );
          } else if (payload.eventType === 'DELETE') {
            setTasks((prev) => prev.filter((t) => t.id !== payload.old.id));
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'categories',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setCategories((prev) =>
              prev.some((c) => c.id === payload.new.id)
                ? prev
                : [...prev, payload.new]
            );
          } else if (payload.eventType === 'DELETE') {
            setCategories((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const addTask = useCallback(
    async (taskInput) => {
      const created = await createTask(taskInput, userId);
      setTasks((prev) =>
        prev.some((t) => t.id === created.id) ? prev : [created, ...prev]
      );
      return created;
    },
    [userId]
  );

  const editTask = useCallback(
    async (id, updates) => {
      const previous = tasks.find((t) => t.id === id);
      if (!previous) return null;
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
      );
      try {
        const updated = await updateTask(id, updates, userId);
        if (updated) {
          setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
        }
        return updated;
      } catch (err) {
        setTasks((prev) => prev.map((t) => (t.id === id ? previous : t)));
        showToast('Could not update task.');
        throw err;
      }
    },
    [tasks, userId, showToast]
  );

  const toggleTask = useCallback(
    async (id) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;
      const updates = {
        completed: nextCompleted,
        completed_at: nextCompleted ? new Date().toISOString() : null,
      };

      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
      );

      try {
        await updateTask(id, updates, userId);
        showToast(
          nextCompleted ? `Completed "${target.title}"` : `Moved back to To Do`,
          async () => {
            const revert = {
              completed: target.completed,
              completed_at: target.completed_at,
            };
            setTasks((prev) =>
              prev.map((t) => (t.id === id ? { ...t, ...revert } : t))
            );
            await updateTask(id, revert, userId);
          }
        );
      } catch {
        setTasks((prev) => prev.map((t) => (t.id === id ? target : t)));
        showToast('Sync error — change reverted.');
      }
    },
    [tasks, userId, showToast]
  );

  const removeTask = useCallback(
    async (id) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      setTasks((prev) => prev.filter((t) => t.id !== id));
      try {
        await deleteTask(id, userId);
        showToast(`Deleted "${target.title}"`, async () => {
          const restored = await createTask(
            {
              title: target.title,
              notes: target.notes,
              priority: target.priority,
              category: target.category,
              due_date: target.due_date,
              completed: target.completed,
            },
            userId
          );
          setTasks((prev) => [restored, ...prev]);
        });
      } catch {
        setTasks((prev) => [target, ...prev]);
        showToast('Could not delete task.');
      }
    },
    [tasks, userId, showToast]
  );

  const moveTaskToToday = useCallback(
    async (id) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;
      const todayKey = getTodayKey();
      const oldDate = target.due_date;

      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, due_date: todayKey } : t))
      );

      try {
        await updateTask(id, { due_date: todayKey }, userId);
        showToast(`Moved "${target.title}" to Today`, async () => {
          setTasks((prev) =>
            prev.map((t) => (t.id === id ? { ...t, due_date: oldDate } : t))
          );
          await updateTask(id, { due_date: oldDate }, userId);
        });
      } catch {
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, due_date: oldDate } : t))
        );
        showToast('Could not move task.');
      }
    },
    [tasks, userId, showToast]
  );

  const moveAllYesterdayToToday = useCallback(async () => {
    const yesterdayKey = getYesterdayKey();
    const todayKey = getTodayKey();
    const unfinished = tasks.filter(
      (t) => t.due_date === yesterdayKey && !t.completed
    );
    if (unfinished.length === 0) return;

    const ids = new Set(unfinished.map((t) => t.id));
    setTasks((prev) =>
      prev.map((t) => (ids.has(t.id) ? { ...t, due_date: todayKey } : t))
    );

    try {
      await Promise.all(
        unfinished.map((t) => updateTask(t.id, { due_date: todayKey }, userId))
      );
      showToast(
        `Moved ${unfinished.length} task${unfinished.length > 1 ? 's' : ''} to Today`
      );
    } catch {
      loadAll();
      showToast('Some tasks could not be moved.');
    }
  }, [tasks, userId, showToast, loadAll]);

  const addCategory = useCallback(
    async (name, color) => {
      const created = await createCategory({ name, color }, userId);
      setCategories((prev) =>
        prev.some((c) => c.id === created.id) ? prev : [...prev, created]
      );
      showToast(`Added category "${created.name}"`);
      return created;
    },
    [userId, showToast]
  );

  const removeCategory = useCallback(
    async (id) => {
      const target = categories.find((c) => c.id === id);
      if (!target) return;
      setCategories((prev) => prev.filter((c) => c.id !== id));
      try {
        await deleteCategory(id, userId);
        showToast(`Removed category "${target.name}"`);
      } catch {
        setCategories((prev) => [...prev, target]);
        showToast('Could not remove category.');
      }
    },
    [categories, userId, showToast]
  );

  // Derived selectors
  const todayKey = getTodayKey();
  const yesterdayKey = getYesterdayKey();

  const todayTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.due_date === todayKey)
        .sort((a, b) => {
          const rankA = PRIORITIES[a.priority]?.rank ?? 1;
          const rankB = PRIORITIES[b.priority]?.rank ?? 1;
          if (rankA !== rankB) return rankA - rankB;
          return new Date(b.created_at) - new Date(a.created_at);
        }),
    [tasks, todayKey]
  );

  const yesterdayUnfinished = useMemo(
    () => tasks.filter((t) => t.due_date === yesterdayKey && !t.completed),
    [tasks, yesterdayKey]
  );

  const streak = useMemo(() => calculateStreak(tasks), [tasks]);

  return {
    tasks,
    todayTasks,
    yesterdayUnfinished,
    categories,
    streak,
    loading,
    error,
    toast,
    dismissToast,
    addTask,
    editTask,
    toggleTask,
    removeTask,
    moveTaskToToday,
    moveAllYesterdayToToday,
    addCategory,
    removeCategory,
    refresh: loadAll,
  };
}
