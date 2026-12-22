'use client';

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  History,
} from 'lucide-react';
import { formatRoomLabel, formatSlotLabel } from '@/lib/initial-data';
import { ResolutionHistoryItem } from '@/types/timetable';

interface ResolutionHistoryPanelProps {
  history: ResolutionHistoryItem[];
}

export function ResolutionHistoryPanel({
  history,
}: ResolutionHistoryPanelProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Resolution History
            </h2>
            <p className="text-xs text-slate-500">
              Chronological audit log of disruptions and validated timetable
              changes.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums">
          {history.length} {history.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      {history.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            No resolution events recorded yet.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Run a disruption scenario above to see old vs new assignments,
            reasons, and timestamps here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {history.map((item) => {
            const isResolved = item.outcome === 'resolved';
            return (
              <div key={item.id} className="p-5 hover:bg-slate-50/50">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {isResolved ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-red-600" />
                      )}
                      <span className="text-sm font-semibold text-slate-900">
                        {item.affectedClass} — {item.subject}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-electric-50 px-2 py-0.5 text-[10px] font-semibold text-electric-700 ring-1 ring-electric-200">
                        <Cpu className="h-2.5 w-2.5" /> Local Engine
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      <span className="font-medium text-slate-700">
                        Disruption:
                      </span>{' '}
                      &ldquo;{item.disruptionMessage}&rdquo;
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {item.resolvedAt}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700">
                    <span className="font-semibold text-slate-500">Old:</span>{' '}
                    {item.oldAssignment.faculty} |{' '}
                    {formatRoomLabel(item.oldAssignment.room)} |{' '}
                    {formatSlotLabel(item.oldAssignment.slot)}
                  </span>

                  {isResolved && item.newAssignment ? (
                    <>
                      <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-medium text-emerald-900">
                        <span className="font-semibold text-emerald-700">
                          New:
                        </span>{' '}
                        {item.newAssignment.faculty} |{' '}
                        {formatRoomLabel(item.newAssignment.room)} |{' '}
                        {formatSlotLabel(item.newAssignment.slot)}
                      </span>
                    </>
                  ) : (
                    <span className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 font-semibold text-red-700">
                      Unresolved — no changes applied
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">Reason:</span>{' '}
                  {item.reason}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
