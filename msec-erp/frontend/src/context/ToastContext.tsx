import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface ToastContextType {
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  success: (message: string) => void;
  error: (message: string) => void;
}

const toastGlobal = globalThis as typeof globalThis & {
  __MSEC_TOAST_CONTEXT__?: React.Context<ToastContextType | undefined>;
};

const ToastContext =
  toastGlobal.__MSEC_TOAST_CONTEXT__ ??
  (toastGlobal.__MSEC_TOAST_CONTEXT__ = createContext<ToastContextType | undefined>(undefined));

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, [removeToast]);

  const success = useCallback((msg: string) => showToast(msg, 'success'), [showToast]);
  const error = useCallback((msg: string) => showToast(msg, 'error'), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error }}>
      {children}
      {/* Floating Toast Container */}
      <div
        className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-md w-full px-4 sm:px-0 pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto p-4 rounded-2xl backdrop-blur-2xl backdrop-saturate-200 border border-white/90 shadow-[0_14px_34px_rgba(131,24,67,0.16),0_0_22px_rgba(244,114,182,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.98)] flex items-center justify-between gap-3 animate-fadeIn text-xs font-bold transition-all ${
              toast.type === 'success'
                ? 'bg-gradient-to-br from-emerald-50/85 via-white/70 to-emerald-100/65 text-emerald-950'
                : toast.type === 'error'
                ? 'bg-gradient-to-br from-rose-100/85 via-white/70 to-pink-100/75 text-rose-950'
                : 'bg-gradient-to-br from-white/80 via-pink-50/65 to-pink-100/70 text-[#831843]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-[#BE185D] shrink-0" />}
              <span className="leading-snug">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-500 hover:text-[#9D174D] p-0.5 rounded-lg shrink-0 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
};

