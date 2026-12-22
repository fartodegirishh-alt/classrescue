'use client';

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';
import { TIME_SLOTS, formatRoomLabel, formatSlotLabel } from '@/lib/initial-data';
import { TimetableEntry } from '@/types/timetable';

interface TimetableTableProps {
  timetable: TimetableEntry[];
  isValid: boolean;
  totalClashes: number;
}

export function TimetableTable({
  timetable,
  isValid,
  totalClashes,
}: TimetableTableProps) {
  const slotOrder = new Map(TIME_SLOTS.map((s, idx) => [s.id, idx]));

  const sorted = [...timetable].sort((a, b) => {
    const slotDiff = (slotOrder.get(a.slot) ?? 0) - (slotOrder.get(b.slot) ?? 0);
    if (slotDiff !== 0) return slotDiff;
    return a.className.localeCompare(b.className);
  });

  const modifiedCount = sorted.filter((e) => e.status === 'modified').length;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Today&apos;s Timetable
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {modifiedCount === 0
              ? 'All 4 classes are running on their baseline schedule.'
              : `${modifiedCount} modified ${
                  modifiedCount === 1 ? 'class is' : 'classes are'
                } highlighted in green with original vs updated assignments.`}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
            isValid
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : 'bg-red-50 text-red-700 ring-red-200'
          }`}
        >
          {isValid ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero-Conflict Validated
            </>
          ) : (
            <>
              <AlertCircle className="h-3.5 w-3.5" />
              {totalClashes} Conflict{totalClashes === 1 ? '' : 's'} Detected
            </>
          )}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Time</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Faculty</th>
              <th className="px-4 py-3">Room</th>
              <th className="px-5 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((entry) => {
              const isModified = entry.status === 'modified';
              const isUnresolved = entry.status === 'unresolved';

              const slotChanged = entry.original.slot !== entry.slot;
              const facultyChanged = entry.original.faculty !== entry.faculty;
              const roomChanged = entry.original.room !== entry.room;

              const rowBg = isUnresolved
                ? 'bg-red-50/80 hover:bg-red-50'
                : isModified
                  ? 'bg-emerald-50/75 hover:bg-emerald-50'
                  : 'bg-white hover:bg-slate-50/70';

              return (
                <React.Fragment key={entry.id}>
                  <tr className={`transition-colors ${rowBg}`}>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900 tabular-nums">
                      <div>{formatSlotLabel(entry.slot)}</div>
                      {slotChanged && (
                        <div className="mt-0.5 text-[11px] font-medium text-emerald-700 line-through decoration-emerald-500/70">
                          {formatSlotLabel(entry.original.slot)}
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="inline-flex items-center rounded-md bg-navy-900/5 px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-inset ring-slate-200/80">
                        {entry.className}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex items-center gap-2 font-medium text-slate-900">
                        {entry.isLab && (
                          <FlaskConical className="h-3.5 w-3.5 text-electric-600" />
                        )}
                        <span>{entry.subject}</span>
                      </div>
                      {entry.isLab && (
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          Laboratory Only
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <div
                        className={`font-medium ${
                          facultyChanged ? 'text-emerald-800' : 'text-slate-800'
                        }`}
                      >
                        {entry.faculty}
                      </div>
                      {facultyChanged && (
                        <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                          was <span className="line-through">{entry.original.faculty}</span>
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <div
                        className={`font-medium ${
                          roomChanged ? 'text-emerald-800' : 'text-slate-800'
                        }`}
                      >
                        {formatRoomLabel(entry.room)}
                      </div>
                      {roomChanged && (
                        <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                          was{' '}
                          <span className="line-through">
                            {formatRoomLabel(entry.original.room)}
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      {isUnresolved ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Unresolved
                        </span>
                      ) : isModified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Modified
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                          Normal
                        </span>
                      )}
                    </td>
                  </tr>

                  {(isModified || isUnresolved) && (
                    <tr
                      className={
                        isUnresolved ? 'bg-red-50/50' : 'bg-emerald-50/40'
                      }
                    >
                      <td colSpan={6} className="px-5 py-2.5 text-xs">
                        {isModified && (
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-wrap items-center gap-1.5 text-slate-600">
                              <span className="font-semibold text-slate-700">
                                Original:
                              </span>
                              <span>
                                {entry.className} | {entry.subject} |{' '}
                                {entry.original.faculty} |{' '}
                                {formatRoomLabel(entry.original.room)} |{' '}
                                {formatSlotLabel(entry.original.slot)}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="font-semibold text-emerald-800">
                                Updated:
                              </span>
                              <span className="font-medium text-emerald-800">
                                {entry.className} | {entry.subject} |{' '}
                                {entry.faculty} | {formatRoomLabel(entry.room)} |{' '}
                                {formatSlotLabel(entry.slot)}
                              </span>
                            </div>
                          </div>
                        )}
                        {entry.lastChangeReason && isModified && (
                          <p className="mt-1 text-emerald-900/80">
                            <span className="font-semibold">Reason:</span>{' '}
                            {entry.lastChangeReason}
                          </p>
                        )}
                        {entry.unresolvedReason && isUnresolved && (
                          <p className="font-medium text-red-700">
                            {entry.unresolvedReason}
                          </p>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
