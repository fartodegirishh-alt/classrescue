'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarOff,
  CheckCircle2,
  Clock,
  Send,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  APP_META,
  formatRoomLabel,
  formatSlotLabel,
} from '@/lib/initial-data';
import {
  LEAVE_TIME_OPTIONS,
  formatReadableDate,
  getTimeOptionMeta,
  previewLeaveImpact,
} from '@/lib/leave-engine';
import {
  ActiveDisruption,
  LeaveRequest,
  LeaveTimeOption,
  TimetableEntry,
  UserAccount,
} from '@/types/timetable';

interface LeaveRequestsPanelProps {
  currentUser: UserAccount;
  adminDisplayName: string;
  timetable: TimetableEntry[];
  activeDisruptions: ActiveDisruption[];
  leaveRequests: LeaveRequest[];
  onSubmitLeave: (payload: {
    date: string;
    timeOption: LeaveTimeOption;
    reason: string;
  }) => void;
  onApproveLeave: (requestId: string, adminNote?: string) => void;
  onRejectLeave: (requestId: string, adminNote?: string) => void;
}

export function LeaveRequestsPanel({
  currentUser,
  adminDisplayName,
  timetable,
  activeDisruptions,
  leaveRequests,
  onSubmitLeave,
  onApproveLeave,
  onRejectLeave,
}: LeaveRequestsPanelProps) {
  const isAdmin = currentUser.role === 'admin';

  // Faculty / Teacher submission form state
  const [date, setDate] = useState('2026-12-22');
  const [timeOption, setTimeOption] = useState<LeaveTimeOption>('after-11');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Admin review state
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected'
  >('all');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  const selectedTimeMeta = getTimeOptionMeta(timeOption);
  const isTodaySelected = date === '2026-12-22';

  // Live dry-run preview for Faculty / Teacher before submitting
  const livePreview = useMemo(() => {
    if (isAdmin || !currentUser.facultyKey) return null;
    return previewLeaveImpact(
      currentUser.facultyKey,
      selectedTimeMeta.from,
      selectedTimeMeta.until,
      timetable,
      activeDisruptions,
      isTodaySelected
    );
  }, [
    isAdmin,
    currentUser.facultyKey,
    selectedTimeMeta.from,
    selectedTimeMeta.until,
    timetable,
    activeDisruptions,
    isTodaySelected,
  ]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!date) {
      setFormError('Please select a date for your absence.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Please provide a brief reason for your leave request.');
      return;
    }
    onSubmitLeave({
      date,
      timeOption,
      reason: reason.trim(),
    });
    setReason('');
  };

  // Counts for Admin overview
  const pendingCount = leaveRequests.filter((r) => r.status === 'pending').length;
  const crucialPendingCount = leaveRequests.filter(
    (r) => r.status === 'pending' && r.isCrucialDay
  ).length;
  const approvedCount = leaveRequests.filter((r) => r.status === 'approved').length;
  const rejectedCount = leaveRequests.filter((r) => r.status === 'rejected').length;

  const visibleRequests = (
    isAdmin
      ? leaveRequests
      : leaveRequests.filter((r) => r.requesterId === currentUser.id)
  ).filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter));

  const getFreshPreview = (req: LeaveRequest) => {
    if (req.status !== 'pending') return null;
    return previewLeaveImpact(
      req.facultyKey,
      req.unavailableFrom,
      req.unavailableUntil,
      timetable,
      activeDisruptions,
      req.date === '2026-12-22'
    );
  };

  return (
    <div className="space-y-6">
      {/* Faculty / Teacher Submission Form */}
      {!isAdmin && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Submit Leave / Absence Request
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Notify Admin <strong>{adminDisplayName}</strong> of your
                upcoming absence. Substitution availability is checked instantly.
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
              <CalendarOff className="h-4 w-4" />
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="leave-date"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Absence Date
                </label>
                <input
                  id="leave-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Today&apos;s live timetable date: {APP_META.date}
                </p>
              </div>

              <div>
                <label
                  htmlFor="leave-time"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Unavailable Period
                </label>
                <select
                  id="leave-time"
                  value={timeOption}
                  onChange={(e) =>
                    setTimeOption(e.target.value as LeaveTimeOption)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                >
                  {LEAVE_TIME_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="leave-reason"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Reason for Leave
              </label>
              <textarea
                id="leave-reason"
                rows={2}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g. Medical appointment, academic conference, personal emergency..."
                className="w-full resize-none rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              />
            </div>

            {/* Live Pre-Check Impact Preview */}
            {livePreview && (
              <div
                className={`rounded-xl border p-4 text-xs ${
                  livePreview.isCrucialDay
                    ? 'border-red-200 bg-red-50/80 text-red-900'
                    : livePreview.affectedClassesPreview.length > 0
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {livePreview.isCrucialDay ? (
                    <>
                      <ShieldAlert className="h-4 w-4 text-red-600" />
                      CRUCIAL DAY WARNING — No Substitute Available
                    </>
                  ) : livePreview.affectedClassesPreview.length > 0 ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Substitute Check Passed (Pending Admin Approval)
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-slate-500" />
                      {isTodaySelected
                        ? 'No scheduled classes affected during this window'
                        : `Future date (${formatReadableDate(date)}) — Admin will review`}
                    </>
                  )}
                </div>

                {livePreview.crucialReason && (
                  <p className="mt-1.5 font-medium text-red-700">
                    {livePreview.crucialReason}
                  </p>
                )}

                {livePreview.affectedClassesPreview.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {livePreview.affectedClassesPreview.map((item) => (
                      <li
                        key={item.entryId}
                        className="rounded-lg bg-white/80 px-3 py-2 text-slate-800 ring-1 ring-inset ring-black/5"
                      >
                        <div className="font-semibold">
                          {item.className} {item.subject} (
                          {formatSlotLabel(item.originalSlot)} ·{' '}
                          {formatRoomLabel(item.originalRoom)})
                          {item.canSubstitute && item.proposedFaculty && (
                            <span className="ml-2 text-emerald-700">
                              → Proposed: {item.proposedFaculty}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-600">
                          {item.selectionReason}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-electric-600/25 hover:bg-electric-700"
              >
                <Send className="h-4 w-4" />
                Submit Request to {adminDisplayName}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin KPI Strip */}
      {isAdmin && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-amber-200/80 bg-white p-4 shadow-card">
            <p className="text-xs font-medium text-slate-500">Pending Review</p>
            <p className="mt-1.5 text-2xl font-bold text-amber-700 tabular-nums">
              {pendingCount}
            </p>
          </div>
          <div
            className={`rounded-2xl border bg-white p-4 shadow-card ${
              crucialPendingCount > 0 ? 'border-red-300 bg-red-50/40' : 'border-slate-200'
            }`}
          >
            <p className="text-xs font-medium text-slate-500">
              Crucial Day Alerts
            </p>
            <p
              className={`mt-1.5 text-2xl font-bold tabular-nums ${
                crucialPendingCount > 0 ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {crucialPendingCount}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-card">
            <p className="text-xs font-medium text-slate-500">Approved</p>
            <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
              {approvedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
            <p className="text-xs font-medium text-slate-500">Rejected</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-700 tabular-nums">
              {rejectedCount}
            </p>
          </div>
        </div>
      )}

      {/* Request List / Admin Approval Inbox */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isAdmin ? 'Faculty & Teacher Leave Inbox' : 'My Leave Requests'}
            </h2>
            <p className="text-xs text-slate-500">
              {isAdmin
                ? 'Review requests, check crucial-day alerts, and approve to automatically substitute classes.'
                : 'Track approvals, assigned substitute teachers, and reasons.'}
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  statusFilter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {visibleRequests.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              No leave requests found.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {isAdmin
                ? 'Sign in as a Faculty or Teacher account to submit a leave request and test instant alerts here.'
                : 'Use the form above to notify the admin about your upcoming absence.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleRequests.map((req) => {
              const timeMeta = getTimeOptionMeta(req.timeOption);
              const live = getFreshPreview(req);
              const isCrucial = live ? live.isCrucialDay : req.isCrucialDay;
              const crucialText = live
                ? live.crucialReason
                : req.crucialReason;
              const previewClasses = live
                ? live.affectedClassesPreview
                : req.affectedClassesPreview;

              return (
                <div
                  key={req.id}
                  className={`p-5 ${
                    req.status === 'pending' && isCrucial
                      ? 'bg-red-50/40'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {req.requesterName}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                          {req.requesterRole}
                        </span>
                        {isCrucial && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700 ring-1 ring-inset ring-red-200">
                            <AlertTriangle className="h-3 w-3" />
                            Crucial Day — No Substitute
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${
                            req.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : req.status === 'rejected'
                                ? 'bg-slate-100 text-slate-700 ring-slate-300'
                                : 'bg-amber-50 text-amber-800 ring-amber-200'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        <strong>{req.dateLabel}</strong> · {timeMeta.label} ·{' '}
                        <span className="italic">&ldquo;{req.reason}&rdquo;</span>
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      Submitted {req.submittedAt}
                    </span>
                  </div>

                  {/* Crucial Day Warning Callout */}
                  {isCrucial && crucialText && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="font-semibold">
                          Crucial Day Alert — Action Required
                        </p>
                        <p className="mt-0.5">{crucialText}</p>
                      </div>
                    </div>
                  )}

                  {/* Substitution Plan & Selection Reasoning */}
                  {previewClasses.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {previewClasses.map((item) => (
                        <div
                          key={`${req.id}-${item.entryId}`}
                          className={`rounded-xl border px-3.5 py-3 text-xs ${
                            item.canSubstitute
                              ? 'border-emerald-200 bg-emerald-50/60'
                              : 'border-red-200 bg-red-50/60'
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                            <span>
                              {item.className} | {item.subject} |{' '}
                              {item.originalFaculty} |{' '}
                              {formatRoomLabel(item.originalRoom)} |{' '}
                              {formatSlotLabel(item.originalSlot)}
                            </span>
                            {item.canSubstitute &&
                              item.proposedFaculty &&
                              item.proposedRoom &&
                              item.proposedSlot && (
                                <>
                                  <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
                                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-900">
                                    <UserCheck className="h-3.5 w-3.5" />
                                    {item.proposedFaculty} |{' '}
                                    {formatRoomLabel(item.proposedRoom)} |{' '}
                                    {formatSlotLabel(item.proposedSlot)}
                                  </span>
                                </>
                              )}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                            <span className="font-semibold text-slate-900">
                              Why this teacher was chosen:
                            </span>{' '}
                            {item.selectionReason}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Admin Review Controls */}
                  {isAdmin && req.status === 'pending' && (
                    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={adminNotes[req.id] ?? ''}
                        onChange={(e) =>
                          setAdminNotes((prev) => ({
                            ...prev,
                            [req.id]: e.target.value,
                          }))
                        }
                        placeholder="Optional note to teacher (e.g. reason for approval/rejection)"
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onApproveLeave(req.id, adminNotes[req.id])
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors ${
                            isCrucial
                              ? 'bg-amber-600 hover:bg-amber-700'
                              : 'bg-emerald-600 hover:bg-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isCrucial
                            ? 'Approve Anyway (Crucial Day)'
                            : 'Approve & Substitute'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onRejectLeave(req.id, adminNotes[req.id])
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject Leave
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Outcome Footer */}
                  {req.status !== 'pending' && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                      <span>
                        Reviewed by <strong>{req.reviewedBy}</strong> at{' '}
                        {req.reviewedAt}
                        {req.adminNote ? ` — "${req.adminNote}"` : ''}
                      </span>
                      {req.appliedChangesSummary &&
                        req.appliedChangesSummary.length > 0 && (
                          <span className="font-medium text-emerald-700">
                            {req.appliedChangesSummary.join(' · ')}
                          </span>
                        )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
