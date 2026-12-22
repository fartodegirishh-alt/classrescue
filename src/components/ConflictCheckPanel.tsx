'use client';

import React from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { ValidationResult } from '@/types/timetable';

interface ConflictCheckPanelProps {
  validation: ValidationResult;
}

export function ConflictCheckPanel({ validation }: ConflictCheckPanelProps) {
  const checks = [
    {
      label: 'Faculty clash',
      issues: validation.facultyClashes,
    },
    {
      label: 'Class clash',
      issues: validation.classClashes,
    },
    {
      label: 'Room clash',
      issues: validation.roomClashes,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Independent Clash Validation
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Verified in TypeScript before every timetable commit.
          </p>
        </div>
        {validation.isValid ? (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 space-y-2.5">
        {checks.map((check) => {
          const passed = check.issues.length === 0;
          return (
            <div
              key={check.label}
              className={`rounded-xl border px-3.5 py-2.5 ${
                passed
                  ? 'border-emerald-200/80 bg-emerald-50/70'
                  : 'border-red-200/80 bg-red-50/80'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span
                  className={`flex items-center gap-2 ${
                    passed ? 'text-emerald-900' : 'text-red-900'
                  }`}
                >
                  {passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  {check.label}:
                </span>
                <span
                  className={passed ? 'text-emerald-700' : 'text-red-700'}
                >
                  {passed ? 'None' : `${check.issues.length} found`}
                </span>
              </div>
              {!passed && (
                <ul className="mt-1.5 space-y-1 pl-6 text-[11px] text-red-700">
                  {check.issues.map((issue, idx) => (
                    <li key={`${issue.type}-${idx}`}>{issue.message}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <span className="text-slate-500">Lab-room type constraint</span>
        <span className="font-semibold text-emerald-700">Enforced</span>
      </div>
    </div>
  );
}
