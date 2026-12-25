import { DEFAULT_CATEGORIES } from './constants';
import { getTodayKey, getYesterdayKey } from './dates';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const TASKS_STORAGE_KEY = 'dailytrack_tasks_v1';
const CATEGORIES_STORAGE_KEY = 'dailytrack_categories_v1';

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getSeedTasks() {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const now = new Date().toISOString();

  return [
    {
      id: makeId(),
      title: 'Review pull requests & plan sprint priorities',
      notes: 'Focus on the auth refactor PR first.',
      priority: 'high',
      category: 'Coding',
      due_date: today,
      completed: false,
      completed_at: null,
      created_at: now,
    },
    {
      id: makeId(),
      title: 'Complete system design chapter notes',
      notes: 'Caching strategies and read/write-through patterns.',
      priority: 'medium',
      category: 'Study',
      due_date: today,
      completed: false,
      completed_at: null,
      created_at: now,
    },
    {
      id: makeId(),
      title: 'Sketch mobile UI flow for side project',
      notes: '',
      priority: 'low',
      category: 'Project',
      due_date: today,
      completed: false,
      completed_at: null,
      created_at: now,
    },
    {
      id: makeId(),
      title: 'Morning workout & stretch',
      notes: '30 min strength training',
      priority: 'medium',
      category: 'Personal',
      due_date: today,
      completed: true,
      completed_at: now,
      created_at: now,
    },
    {
      id: makeId(),
      title: 'Clean up API error handling',
      notes: 'Carried over — add retry toast for offline requests.',
      priority: 'high',
      category: 'Coding',
      due_date: yesterday,
      completed: false,
      completed_at: null,
      created_at: now,
    },
    {
      id: makeId(),
      title: 'Read 20 pages of technical book',
      notes: '',
      priority: 'low',
      category: 'Study',
      due_date: yesterday,
      completed: true,
      completed_at: now,
      created_at: now,
    },
  ];
}

// --- LocalStorage helpers ---
function readLocalTasks() {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      const seeded = getSeedTasks();
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalTasks(tasks) {
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}

function readLocalCategories() {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        CATEGORIES_STORAGE_KEY,
        JSON.stringify(DEFAULT_CATEGORIES)
      );
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

function writeLocalCategories(categories) {
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
}

// --- Unified Task API ---
export async function fetchTasks(userId) {
  if (isSupabaseConfigured && userId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocalTasks();
}

export async function createTask(taskInput, userId) {
  const newTask = {
    title: taskInput.title.trim(),
    notes: (taskInput.notes || '').trim(),
    priority: taskInput.priority || 'medium',
    category: taskInput.category || 'Personal',
    due_date: taskInput.due_date || getTodayKey(),
    completed: Boolean(taskInput.completed),
    completed_at: taskInput.completed ? new Date().toISOString() : null,
  };

  if (isSupabaseConfigured && userId) {
    const { data, error } = await supabase
      .from('tasks')
      .insert([{ ...newTask, user_id: userId }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const localTask = {
    ...newTask,
    id: makeId(),
    created_at: new Date().toISOString(),
  };
  const tasks = [localTask, ...readLocalTasks()];
  writeLocalTasks(tasks);
  return localTask;
}

export async function updateTask(id, updates, userId) {
  const payload = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && userId) {
    const { data, error } = await supabase
      .from('tasks')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const tasks = readLocalTasks();
  let updated = null;
  const next = tasks.map((t) => {
    if (t.id === id) {
      updated = { ...t, ...payload };
      return updated;
    }
    return t;
  });
  writeLocalTasks(next);
  return updated;
}

export async function deleteTask(id, userId) {
  if (isSupabaseConfigured && userId) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
    return;
  }

  const next = readLocalTasks().filter((t) => t.id !== id);
  writeLocalTasks(next);
}

// --- Unified Categories API ---
export async function fetchCategories(userId) {
  if (isSupabaseConfigured && userId) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    if (!data || data.length === 0) {
      // Seed default categories for first-time Supabase user
      const rows = DEFAULT_CATEGORIES.map(({ name, color }) => ({
        user_id: userId,
        name,
        color,
      }));
      const { data: inserted, error: insertError } = await supabase
        .from('categories')
        .insert(rows)
        .select();
      if (insertError) throw insertError;
      return inserted || DEFAULT_CATEGORIES;
    }
    return data;
  }
  return readLocalCategories();
}

export async function createCategory({ name, color }, userId) {
  if (isSupabaseConfigured && userId) {
    const { data, error } = await supabase
      .from('categories')
      .insert([{ user_id: userId, name: name.trim(), color }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const cat = { id: makeId(), name: name.trim(), color };
  const next = [...readLocalCategories(), cat];
  writeLocalCategories(next);
  return cat;
}

export async function deleteCategory(id, userId) {
  if (isSupabaseConfigured && userId) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw error;
    return;
  }

  const next = readLocalCategories().filter((c) => c.id !== id);
  writeLocalCategories(next);
}
