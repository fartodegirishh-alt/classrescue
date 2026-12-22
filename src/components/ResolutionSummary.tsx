'use client';

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { formatRoomLabel, formatSlotLabel } from '@/lib/initial-data';
import { EngineResolutionResult } from '@/types/timetable';

interface ResolutionSummaryProps {
  result: EngineResolutionResult | null;
}

export function ResolutionSummary({ result }: ResolutionSummaryProps) {
  if (!result) return null;

  return (
    <div
      className={`rounded-2xl border p-5 shadow-card ${
        result.changes.length === 0
          ? 'border-slate-200 bg-white'
          : result.allResolved
            ? 'border-emerald-200 bg-emerald-50/50'
            : 'border-red-200 bg-red-50/50'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {result.changes.length === 0 ? (
            <Info className="h-5 w-5 text-electric-600" />
          ) : result.allResolved ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-600" />
          )}
          <h3 className="text-sm font-semibold text-slate-900">
            Latest Resolution Summary
          </h3>
        </div>

        {result.validation.isValid && result.changes.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            All 3 Clash Checks Passed
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs text-slate-600">{result.summaryMessage}</p>

      {result.changes.length > 0 && (
        <div className="mt-4 space-y-3">
          {result.changes.map((change) => {
            const isResolved = change.outcome === 'resolved';
            return (
              <div
                key={`${change.entryId}-${change.outcome}`}
                className={`rounded-xl border bg-white p-4 ${
                  isResolved ? 'border-emerald-200/80' : 'border-red-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {change.className} — {change.subject}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isResolved
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                        : 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200'
                    }`}
                  >
                    {isResolved ? 'Applied & Verified' : 'No Feasible Solution'}
                  </span>
                </div>

                {isResolved && change.newAssignment ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Original
                      </div>
                      <div className="mt-0.5 font-medium text-slate-700">
                        {change.className} | {change.subject} |{' '}
                        {change.oldAssignment.faculty} |{' '}
                        {formatRoomLabel(change.oldAssignment.room)} |{' '}
                        {formatSlotLabel(change.oldAssignment.slot)}
                      </div>
                    </div>

                    <ArrowRight className="mx-auto hidden h-4 w-4 text-emerald-600 sm:block" />

                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                        Updated
                      </div>
                      <div className="mt-0.5 font-semibold text-emerald-900">
                        {change.className} | {change.subject} |{' '}
                        {change.newAssignment.faculty} |{' '}
                        {formatRoomLabel(change.newAssignment.room)} |{' '}
                        {formatSlotLabel(change.newAssignment.slot)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {change.reason}
                  </div>
                )}

                {isResolved && (
                  <p className="mt-2.5 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Reason:</span>{' '}
                    {change.reason}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
