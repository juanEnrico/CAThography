import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { Bell, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { toast, dismissToast, setActiveView } = useApp();

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-[#2A1B14] text-[#FAF7F2] p-4 rounded-xl shadow-2xl border border-[#C45A2C]/40 flex items-start gap-3">
        <div className="p-1.5 bg-[#C45A2C] rounded-lg text-white shrink-0 mt-0.5">
          <Bell className="w-4 h-4 animate-bounce" />
        </div>

        <div className="flex-1 min-w-0 space-y-0.5">
          <p className="text-xs font-bold text-white flex items-center justify-between">
            <span>{toast.title}</span>
            <span className="text-[10px] text-amber-300/80 font-normal">Real-Time Alert</span>
          </p>
          <p className="text-xs text-stone-300 leading-snug line-clamp-2">
            {toast.message}
          </p>
          <div className="pt-1.5 flex items-center gap-3 text-[11px]">
            <button
              onClick={() => {
                setActiveView('admin');
                dismissToast();
              }}
              className="text-[#F59E0B] hover:underline font-semibold"
            >
              Open Dashboard →
            </button>
          </div>
        </div>

        <button
          onClick={dismissToast}
          className="text-stone-400 hover:text-white p-1 rounded-full transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
