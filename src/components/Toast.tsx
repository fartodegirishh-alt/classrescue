'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  variant: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const styles =
    toast.variant === 'success'
      ? 'border-emerald-200 bg-emerald-950 text-white'
      : toast.variant === 'error'
        ? 'border-red-200 bg-red-950 text-white'
        : 'border-slate-700 bg-navy-900 text-white';

  const Icon =
    toast.variant === 'success'
      ? CheckCircle2
      : toast.variant === 'error'
        ? AlertCircle
        : Info;

  const iconColor =
    toast.variant === 'success'
      ? 'text-emerald-400'
      : toast.variant === 'error'
        ? 'text-red-400'
        : 'text-electric-500';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md px-4 sm:px-0">
      <div
        role="status"
        className={`flex items-start gap-3 rounded-2xl border p-4 shadow-xl ${styles}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{toast.title}</p>
          {toast.description && (
            <p className="mt-0.5 text-xs text-slate-300">{toast.description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
