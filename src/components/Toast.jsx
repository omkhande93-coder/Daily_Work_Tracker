import { RotateCcw, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-32 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-toast-up"
    >
      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-700/80 bg-zinc-900 dark:bg-zinc-900 text-zinc-100 px-4 py-3 shadow-2xl shadow-black/40">
        <span className="text-sm truncate">{toast.message}</span>
        <div className="flex items-center gap-2 shrink-0">
          {toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo();
                onDismiss();
              }}
              className="flex items-center gap-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="p-1 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
