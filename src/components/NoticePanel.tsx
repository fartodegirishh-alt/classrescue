'use client';

import React, { useState } from 'react';
import { Check, Copy, Megaphone } from 'lucide-react';

interface NoticePanelProps {
  notices: string[];
}

export function NoticePanel({ notices }: NoticePanelProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | 'all' | null>(null);

  const handleCopy = async (text: string, key: number | 'all') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedIndex(key);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Student Notice Generator
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Auto-drafted notices ready for WhatsApp, email, or LMS.
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
          <Megaphone className="h-4 w-4" />
        </div>
      </div>

      {notices.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center">
          <p className="text-xs font-medium text-slate-500">
            No notices generated yet.
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Resolve a timetable disruption to automatically generate a student
            notice.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {notices.map((notice, idx) => (
            <div
              key={`${idx}-${notice.slice(0, 20)}`}
              className="rounded-xl border border-electric-100 bg-electric-50/60 p-3.5"
            >
              <p className="text-xs font-medium leading-relaxed text-slate-800">
                {notice}
              </p>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleCopy(notice, idx)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    copiedIndex === idx
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Notice
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}

          {notices.length > 1 && (
            <button
              type="button"
              onClick={() => handleCopy(notices.join('\n\n'), 'all')}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                copiedIndex === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-navy-900 text-white hover:bg-navy-800'
              }`}
            >
              {copiedIndex === 'all' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  All Notices Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy All Notices ({notices.length})
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
