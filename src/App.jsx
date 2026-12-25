import { useState } from 'react';
import {
  CheckSquare,
  Cloud,
  HardDrive,
  Loader2,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { useAuth } from './hooks/useAuth';
import { useTasks } from './hooks/useTasks';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import TodayView from './components/TodayView';
import HistoryView from './components/HistoryView';
import CategoriesView from './components/CategoriesView';
import TaskModal from './components/TaskModal';
import Toast from './components/Toast';

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const auth = useAuth();
  const [activeTab, setActiveTab] = useState('today');
  const [editingTask, setEditingTask] = useState(null);

  const taskState = useTasks(auth.user?.id ?? null);

  if (auth.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-[#0a0a0a]">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  // Require login screen when Supabase IS configured and user is not signed in
  if (auth.isSupabaseConfigured && !auth.user) {
    return <AuthScreen signIn={auth.signIn} signUp={auth.signUp} />;
  }

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-[#0a0a0a] text-zinc-900 dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        streak={taskState.streak}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        isSupabaseConfigured={auth.isSupabaseConfigured}
        user={auth.user}
        onSignOut={auth.signOut}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Header */}
        <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800/80 bg-white/95 dark:bg-[#0c0c0d]/95 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <CheckSquare className="h-4 w-4 text-emerald-500" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight">DailyTrack</h1>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                {auth.isSupabaseConfigured ? (
                  <>
                    <Cloud className="h-2.5 w-2.5 text-emerald-500" /> Synced
                  </>
                ) : (
                  <>
                    <HardDrive className="h-2.5 w-2.5 text-amber-500" /> Local
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
            >
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            {auth.user && (
              <button
                type="button"
                onClick={auth.signOut}
                aria-label="Sign out"
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </header>

        {/* Centered max-width container */}
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 md:px-8 pt-5 md:pt-8">
          {taskState.error && (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
              {taskState.error}
            </div>
          )}

          {taskState.loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
            </div>
          ) : activeTab === 'today' ? (
            <TodayView
              todayTasks={taskState.todayTasks}
              yesterdayUnfinished={taskState.yesterdayUnfinished}
              categories={taskState.categories}
              streak={taskState.streak}
              onAdd={taskState.addTask}
              onToggle={taskState.toggleTask}
              onEdit={setEditingTask}
              onDelete={taskState.removeTask}
              onMoveToToday={taskState.moveTaskToToday}
              onMoveAllYesterdayToToday={taskState.moveAllYesterdayToToday}
            />
          ) : activeTab === 'history' ? (
            <HistoryView
              tasks={taskState.tasks}
              categories={taskState.categories}
              streak={taskState.streak}
            />
          ) : (
            <CategoriesView
              categories={taskState.categories}
              tasks={taskState.tasks}
              onAddCategory={taskState.addCategory}
              onRemoveCategory={taskState.removeCategory}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Edit Task Modal */}
      {editingTask && (
        <TaskModal
          task={editingTask}
          categories={taskState.categories}
          onSave={taskState.editTask}
          onClose={() => setEditingTask(null)}
        />
      )}

      {/* Undo Toast */}
      <Toast toast={taskState.toast} onDismiss={taskState.dismissToast} />
    </div>
  );
}
