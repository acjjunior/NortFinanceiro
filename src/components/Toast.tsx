import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { ToastState } from '../hooks/useToast';

export function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 animate-bounce">
      <div className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold border ${
        toast.type === 'success'
          ? 'bg-slate-900 text-white border-slate-700'
          : toast.type === 'info'
          ? 'bg-blue-900 text-white border-blue-700'
          : 'bg-rose-900 text-white border-rose-700'
      }`}>
        {toast.type === 'success' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
