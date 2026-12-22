'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarOff,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ConflictCheckPanel } from '@/components/ConflictCheckPanel';
import { DisruptionCentre } from '@/components/DisruptionCentre';
import { Header } from '@/components/Header';
import { LabsAndClassroomsPanel } from '@/components/LabsAndClassroomsPanel';
import { LeaveRequestsPanel } from '@/components/LeaveRequestsPanel';
import { LoginPage } from '@/components/LoginPage';
import { NoticePanel } from '@/components/NoticePanel';
import { ResolutionHistoryPanel } from '@/components/ResolutionHistoryPanel';
import { ResolutionSummary } from '@/components/ResolutionSummary';
import { SettingsPanel } from '@/components/SettingsPanel';
import { Sidebar } from '@/components/Sidebar';
import { StatsCards } from '@/components/StatsCards';
import { Toast, ToastMessage } from '@/components/Toast';
import { WeeklyTimetable } from '@/components/WeeklyTimetable';
import { getAdminAccount } from '@/lib/auth';
import {
  cloneInitialTimetable,
  formatHourRangeToSlots,
  formatRoomLabel,
  formatSlotLabel,
} from '@/lib/initial-data';
import {
  formatReadableDate,
  getTimeOptionMeta,
  previewLeaveImpact,
} from '@/lib/leave-engine';
import { resolveDisruption } from '@/lib/resolution-engine';
import { validateTimetable } from '@/lib/validator';
import {
  ActiveDisruption,
  AnalysisApiResponse,
  AppNotification,
  EngineResolutionResult,
  LeaveRequest,
  LeaveTimeOption,
  NavSection,
  ResolutionHistoryItem,
  TimetableEntry,
  UserAccount,
} from '@/types/timetable';

const STORAGE_KEY = 'classrescue_workspace_v2';
const SESSION_USER_KEY = 'classrescue_current_user_v2';

interface PersistedWorkspace {
  timetable: TimetableEntry[];
  activeDisruptions: ActiveDisruption[];
  history: ResolutionHistoryItem[];
  notices: string[];
  leaveRequests: LeaveRequest[];
  notifications: AppNotification[];
  adminDisplayName: string;
}

function nowTimeString(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function ClassRescuePage() {
  const [hydrated, setHydrated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [adminDisplayName, setAdminDisplayName] = useState(
    () => getAdminAccount().name
  );

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [timetable, setTimetable] = useState<TimetableEntry[]>(() =>
    cloneInitialTimetable()
  );
  const [activeDisruptions, setActiveDisruptions] = useState<
    ActiveDisruption[]
  >([]);
  const [history, setHistory] = useState<ResolutionHistoryItem[]>([]);
  const [notices, setNotices] = useState<string[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [latestResult, setLatestResult] =
    useState<EngineResolutionResult | null>(null);

  const [message, setMessage] = useState('');
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [lastApiResponse, setLastApiResponse] =
    useState<AnalysisApiResponse | null>(null);

  const [engineHealthy, setEngineHealthy] = useState<boolean | null>(null);
  const [healthUptimeSeconds, setHealthUptimeSeconds] = useState<number | null>(
    null
  );

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (
    variant: ToastMessage['variant'],
    title: string,
    description?: string
  ) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({
      id: String(Date.now()),
      variant,
      title,
      description,
    });
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  // Load persisted workspace & active session once on client mount
  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as Partial<PersistedWorkspace>;
        if (Array.isArray(parsed.timetable) && parsed.timetable.length > 0) {
          setTimetable(parsed.timetable);
        }
        if (Array.isArray(parsed.activeDisruptions)) {
          setActiveDisruptions(parsed.activeDisruptions);
        }
        if (Array.isArray(parsed.history)) setHistory(parsed.history);
        if (Array.isArray(parsed.notices)) setNotices(parsed.notices);
        if (Array.isArray(parsed.leaveRequests)) {
          setLeaveRequests(parsed.leaveRequests);
        }
        if (Array.isArray(parsed.notifications)) {
          setNotifications(parsed.notifications);
        }
        if (
          typeof parsed.adminDisplayName === 'string' &&
          parsed.adminDisplayName.trim()
        ) {
          setAdminDisplayName(parsed.adminDisplayName.trim());
        }
      }

      const savedUserRaw = localStorage.getItem(SESSION_USER_KEY);
      if (savedUserRaw) {
        setCurrentUser(JSON.parse(savedUserRaw) as UserAccount);
      }
    } catch {
      // Ignore corrupt localStorage entries gracefully
    } finally {
      setHydrated(true);
    }
  }, []);

  // Save workspace changes so switching accounts keeps state intact
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedWorkspace = {
        timetable,
        activeDisruptions,
        history,
        notices,
        leaveRequests,
        notifications,
        adminDisplayName,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota/storage errors
    }
  }, [
    hydrated,
    timetable,
    activeDisruptions,
    history,
    notices,
    leaveRequests,
    notifications,
    adminDisplayName,
  ]);

  // Persist current user session
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (currentUser) {
        localStorage.setItem(SESSION_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(SESSION_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [hydrated, currentUser]);

  // Poll local container health check endpoint
  useEffect(() => {
    let active = true;
    fetch('/api/health', { cache: 'no-store' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setEngineHealthy(false);
          return;
        }
        const data = (await res.json()) as {
          status?: string;
          uptimeSeconds?: number;
        };
        if (!active) return;
        setEngineHealthy(data.status === 'ok');
        setHealthUptimeSeconds(
          typeof data.uptimeSeconds === 'number' ? data.uptimeSeconds : null
        );
      })
      .catch(() => {
        if (!active) return;
        setEngineHealthy(false);
      });
    return () => {
      active = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const validation = useMemo(() => validateTimetable(timetable), [timetable]);

  const resolvedClassesCount = useMemo(
    () => timetable.filter((entry) => entry.status === 'modified').length,
    [timetable]
  );

  const unresolvedClassesCount = useMemo(
    () => timetable.filter((entry) => entry.status === 'unresolved').length,
    [timetable]
  );

  const totalConflicts = validation.totalClashes + unresolvedClassesCount;

  const isAdmin = currentUser?.role === 'admin';

  const visibleNotifications = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') {
      return notifications.filter((n) => n.targetRole === 'admin');
    }
    return notifications.filter(
      (n) => n.targetRole === 'user' && n.targetUserId === currentUser.id
    );
  }, [currentUser, notifications]);

  const pendingLeavesCount = useMemo(() => {
    if (!currentUser) return 0;
    if (currentUser.role === 'admin') {
      return leaveRequests.filter((r) => r.status === 'pending').length;
    }
    return leaveRequests.filter(
      (r) => r.requesterId === currentUser.id && r.status === 'pending'
    ).length;
  }, [currentUser, leaveRequests]);

  const crucialPendingLeaves = useMemo(
    () =>
      leaveRequests.filter((r) => r.status === 'pending' && r.isCrucialDay),
    [leaveRequests]
  );

  const myClassesToday = useMemo(() => {
    if (!currentUser?.facultyKey) return timetable;
    return timetable.filter(
      (e) => e.faculty.toLowerCase() === currentUser.facultyKey!.toLowerCase()
    );
  }, [currentUser, timetable]);

  const pushNotification = (notif: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: nowTimeString(),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleMarkAllRead = () => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) => {
        const matches =
          currentUser.role === 'admin'
            ? n.targetRole === 'admin'
            : n.targetRole === 'user' && n.targetUserId === currentUser.id;
        return matches ? { ...n, read: true } : n;
      })
    );
  };

  const handleLogin = (user: UserAccount) => {
    setCurrentUser(user);
    setActiveSection('dashboard');
    showToast(
      'success',
      `Welcome, ${user.name}`,
      `Signed in to ClassRescue as ${user.roleLabel}.`
    );
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setMobileMenuOpen(false);
    setActiveSection('dashboard');
  };

  const handleUpdateAdminName = (nextName: string) => {
    const cleaned = nextName.trim() || 'Admin';
    setAdminDisplayName(cleaned);
    if (currentUser?.role === 'admin') {
      setCurrentUser({ ...currentUser, name: cleaned });
    }
  };

  // Direct Admin NLP Disruption Rescue
  const handleAnalyseAndRescue = async (overrideMessage?: string) => {
    const query = (overrideMessage ?? message).trim();
    if (!query) {
      showToast(
        'info',
        'Enter a disruption description',
        'For example: "Patil sir is on leave after 11".'
      );
      return;
    }

    if (overrideMessage) {
      setMessage(overrideMessage);
    }

    setIsAnalysing(true);
    setLastApiResponse(null);

    try {
      const res = await fetch('/api/analyse-disruption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          currentTimetable: timetable,
        }),
      });

      let apiData: AnalysisApiResponse;
      try {
        apiData = (await res.json()) as AnalysisApiResponse;
      } catch {
        throw new Error(`Invalid response received (HTTP ${res.status}).`);
      }

      if (!res.ok) {
        const errorResponse: AnalysisApiResponse = {
          status: 'error',
          source: 'local',
          error:
            apiData.error ||
            `Server returned HTTP ${res.status} while analysing the disruption.`,
        };
        setLastApiResponse(errorResponse);
        showToast('error', 'Analysis failed', errorResponse.error);
        return;
      }

      setLastApiResponse(apiData);

      if (apiData.status === 'error') {
        showToast(
          'error',
          'Analysis failed',
          apiData.error || 'Please try again.'
        );
        return;
      }

      if (apiData.status === 'clarification_needed' || !apiData.disruption) {
        showToast(
          'info',
          'Clarification needed',
          apiData.clarificationQuestion ||
            'Please specify the unavailable resource and time window.'
        );
        return;
      }

      const analysis = apiData.disruption;
      const unavailableSlots = formatHourRangeToSlots(
        analysis.unavailableFrom,
        analysis.unavailableUntil
      );

      const resolution = resolveDisruption(
        timetable,
        activeDisruptions,
        analysis
      );

      setTimetable(resolution.updatedTimetable);
      setLatestResult(resolution);

      const timestamp = nowTimeString();
      const disruptionId = `dis-${Date.now()}`;

      const newDisruption: ActiveDisruption = {
        id: disruptionId,
        message: query,
        analysis,
        unavailableSlots,
        source: apiData.source,
        timestamp,
        resolvedCount: resolution.changes.filter(
          (c) => c.outcome === 'resolved'
        ).length,
        unresolvedCount: resolution.changes.filter(
          (c) => c.outcome === 'unresolved'
        ).length,
      };

      setActiveDisruptions((prev) => {
        const key = `${analysis.resourceType}:${analysis.resource.toLowerCase()}:${unavailableSlots.join(',')}`;
        const exists = prev.some(
          (d) =>
            `${d.analysis.resourceType}:${d.analysis.resource.toLowerCase()}:${d.unavailableSlots.join(',')}` ===
            key
        );
        return exists ? prev : [newDisruption, ...prev];
      });

      if (resolution.changes.length > 0) {
        const newHistoryEntries: ResolutionHistoryItem[] =
          resolution.changes.map((change, idx) => ({
            id: `${disruptionId}-${idx}`,
            disruptionId,
            disruptionMessage: query,
            affectedClass: change.className,
            subject: change.subject,
            outcome: change.outcome,
            oldAssignment: change.oldAssignment,
            newAssignment: change.newAssignment,
            reason: change.reason,
            resolvedAt: timestamp,
            source: apiData.source,
            noticeText: change.noticeText,
          }));

        setHistory((prev) => [...newHistoryEntries, ...prev]);
      }

      if (resolution.notices.length > 0) {
        setNotices(resolution.notices);
      }

      if (resolution.changes.length === 0) {
        showToast('info', 'No affected classes', resolution.summaryMessage);
      } else if (resolution.allResolved) {
        showToast(
          'success',
          'Timetable rescued with zero clashes',
          resolution.summaryMessage
        );
      } else {
        showToast(
          'error',
          'Unresolved timetable conflict',
          resolution.summaryMessage
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to contact /api/analyse-disruption.';
      setLastApiResponse({
        status: 'error',
        source: 'local',
        error: msg,
      });
      showToast('error', 'Request error', msg);
    } finally {
      setIsAnalysing(false);
    }
  };

  // Faculty / Teacher Leave Request Submission
  const handleSubmitLeave = (payload: {
    date: string;
    timeOption: LeaveTimeOption;
    reason: string;
  }) => {
    if (!currentUser || !currentUser.facultyKey) return;

    const meta = getTimeOptionMeta(payload.timeOption);
    const isToday = payload.date === '2026-12-22';

    const preview = previewLeaveImpact(
      currentUser.facultyKey,
      meta.from,
      meta.until,
      timetable,
      activeDisruptions,
      isToday
    );

    const request: LeaveRequest = {
      id: `leave-${Date.now()}`,
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      requesterRole: currentUser.role,
      facultyKey: currentUser.facultyKey,
      date: payload.date,
      dateLabel: formatReadableDate(payload.date),
      timeOption: payload.timeOption,
      unavailableFrom: meta.from,
      unavailableUntil: meta.until,
      reason: payload.reason,
      submittedAt: nowTimeString(),
      status: 'pending',
      isCrucialDay: preview.isCrucialDay,
      crucialReason: preview.crucialReason,
      affectedClassesPreview: preview.affectedClassesPreview,
    };

    setLeaveRequests((prev) => [request, ...prev]);

    // Notify Admin immediately (critical alert if Crucial Day!)
    pushNotification({
      targetRole: 'admin',
      severity: preview.isCrucialDay ? 'critical' : 'warning',
      title: preview.isCrucialDay
        ? `CRUCIAL DAY: ${currentUser.name} Leave Request`
        : `Leave Request: ${currentUser.name}`,
      message: preview.isCrucialDay
        ? `${currentUser.name} requested leave on ${request.dateLabel} (${meta.label}). No substitute teacher is available! Please approve or reject.`
        : `${currentUser.name} requested leave on ${request.dateLabel} (${meta.label}) for "${request.reason}". Ready for your approval.`,
      linkedSection: 'leaves',
    });

    showToast(
      preview.isCrucialDay ? 'error' : 'success',
      preview.isCrucialDay
        ? 'Submitted with Crucial Day Warning'
        : 'Leave request sent to Admin',
      `Admin ${adminDisplayName} has been notified to review your request.`
    );
  };

  // Admin approves leave -> automatically substitutes classes & explains why
  const handleApproveLeave = (requestId: string, adminNote?: string) => {
    const req = leaveRequests.find((r) => r.id === requestId);
    if (!req || !currentUser || currentUser.role !== 'admin') return;

    const isToday = req.date === '2026-12-22';
    const timeMeta = getTimeOptionMeta(req.timeOption);
    const timestamp = nowTimeString();

    let appliedSummary: string[] = [];
    let updatedPreview = req.affectedClassesPreview;
    let approvedCrucial = req.isCrucialDay;
    let approvedCrucialReason = req.crucialReason;

    if (isToday) {
      const preview = previewLeaveImpact(
        req.facultyKey,
        req.unavailableFrom,
        req.unavailableUntil,
        timetable,
        activeDisruptions,
        true
      );
      updatedPreview = preview.affectedClassesPreview;
      approvedCrucial = preview.isCrucialDay;
      approvedCrucialReason = preview.crucialReason;

      const resolution = preview.resolution;
      setTimetable(resolution.updatedTimetable);
      setLatestResult(resolution);

      const unavailableSlots = formatHourRangeToSlots(
        req.unavailableFrom,
        req.unavailableUntil
      );
      const disruptionId = `dis-leave-${Date.now()}`;
      const disruptionMsg = `Approved leave: ${req.requesterName} (${timeMeta.label}) — ${req.reason}`;

      setActiveDisruptions((prev) => {
        const key = `faculty:${req.facultyKey.toLowerCase()}:${unavailableSlots.join(',')}`;
        const exists = prev.some(
          (d) =>
            `${d.analysis.resourceType}:${d.analysis.resource.toLowerCase()}:${d.unavailableSlots.join(',')}` ===
            key
        );
        return exists
          ? prev
          : [
              {
                id: disruptionId,
                message: disruptionMsg,
                analysis: preview.analysis,
                unavailableSlots,
                source: 'local',
                timestamp,
                resolvedCount: resolution.changes.filter(
                  (c) => c.outcome === 'resolved'
                ).length,
                unresolvedCount: resolution.changes.filter(
                  (c) => c.outcome === 'unresolved'
                ).length,
              },
              ...prev,
            ];
      });

      if (resolution.changes.length > 0) {
        const newHistory: ResolutionHistoryItem[] = resolution.changes.map(
          (change, idx) => ({
            id: `${disruptionId}-${idx}`,
            disruptionId,
            disruptionMessage: disruptionMsg,
            affectedClass: change.className,
            subject: change.subject,
            outcome: change.outcome,
            oldAssignment: change.oldAssignment,
            newAssignment: change.newAssignment,
            reason:
              updatedPreview.find((p) => p.entryId === change.entryId)
                ?.selectionReason || change.reason,
            resolvedAt: timestamp,
            source: 'local',
            noticeText: change.noticeText,
          })
        );
        setHistory((prev) => [...newHistory, ...prev]);

        appliedSummary = resolution.changes.map((c) =>
          c.outcome === 'resolved' && c.newAssignment
            ? `${c.className} ${c.subject} → ${c.newAssignment.faculty} (${formatRoomLabel(
                c.newAssignment.room
              )}, ${formatSlotLabel(c.newAssignment.slot)})`
            : `${c.className} ${c.subject}: Unresolved (No substitute)`
        );
      }

      if (resolution.notices.length > 0) {
        setNotices(resolution.notices);
      }
    } else {
      appliedSummary = [`Future leave approved for ${req.dateLabel}`];
    }

    setLeaveRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'approved',
              isCrucialDay: approvedCrucial,
              crucialReason: approvedCrucialReason,
              affectedClassesPreview: updatedPreview,
              reviewedBy: currentUser.name,
              reviewedAt: timestamp,
              adminNote: adminNote?.trim() || undefined,
              appliedChangesSummary: appliedSummary,
            }
          : r
      )
    );

    // Notify requester
    pushNotification({
      targetRole: 'user',
      targetUserId: req.requesterId,
      severity: approvedCrucial ? 'warning' : 'success',
      title: `Leave Approved by ${currentUser.name}`,
      message:
        appliedSummary.length > 0
          ? `Your leave for ${req.dateLabel} (${timeMeta.label}) was approved. ${appliedSummary.join('; ')}.${
              adminNote?.trim() ? ` Note: "${adminNote.trim()}"` : ''
            }`
          : `Your leave for ${req.dateLabel} (${timeMeta.label}) was approved.`,
      linkedSection: 'leaves',
    });

    showToast(
      approvedCrucial ? 'info' : 'success',
      approvedCrucial
        ? 'Leave approved (Crucial Day flagged)'
        : 'Leave approved & timetable substituted',
      appliedSummary.join(' · ') || `${req.requesterName}'s leave approved.`
    );
  };

  // Admin rejects leave -> timetable unchanged
  const handleRejectLeave = (requestId: string, adminNote?: string) => {
    const req = leaveRequests.find((r) => r.id === requestId);
    if (!req || !currentUser || currentUser.role !== 'admin') return;

    const timestamp = nowTimeString();
    const timeMeta = getTimeOptionMeta(req.timeOption);

    setLeaveRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'rejected',
              reviewedBy: currentUser.name,
              reviewedAt: timestamp,
              adminNote: adminNote?.trim() || undefined,
            }
          : r
      )
    );

    pushNotification({
      targetRole: 'user',
      targetUserId: req.requesterId,
      severity: 'warning',
      title: `Leave Rejected by ${currentUser.name}`,
      message: `Your leave request for ${req.dateLabel} (${timeMeta.label}) was rejected. Timetable remains unchanged.${
        adminNote?.trim() ? ` Reason: "${adminNote.trim()}"` : ''
      }`,
      linkedSection: 'leaves',
    });

    showToast(
      'info',
      'Leave request rejected',
      `No changes were applied to ${req.requesterName}'s schedule.`
    );
  };

  const handleReportRoomOutage = (roomLabel: string) => {
    const preset = `${roomLabel} is unavailable today`;
    setMessage(preset);
    setActiveSection('disruption');
  };

  const handleResetDemo = () => {
    setTimetable(cloneInitialTimetable());
    setActiveDisruptions([]);
    setHistory([]);
    setNotices([]);
    setLeaveRequests([]);
    setNotifications([]);
    setLatestResult(null);
    setLastApiResponse(null);
    setMessage('');
    showToast(
      'info',
      'Demo reset',
      'Timetable, leave requests, and alerts restored to baseline state.'
    );
  };

  // Avoid login flash before reading localStorage
  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading ClassRescue...
      </div>
    );
  }

  // Show Login Page if not signed in
  if (!currentUser) {
    return (
      <>
        <LoginPage
          onLogin={handleLogin}
          adminDisplayName={adminDisplayName}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        currentUser={currentUser}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        activeDisruptionsCount={activeDisruptions.length}
        pendingLeavesCount={pendingLeavesCount}
        historyCount={history.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSignOut={handleSignOut}
      />

      <div className="lg:pl-64">
        <Header
          currentUser={currentUser}
          adminDisplayName={adminDisplayName}
          activeSection={activeSection}
          engineHealthy={engineHealthy}
          conflictCount={totalConflicts}
          notifications={visibleNotifications}
          onMarkAllRead={handleMarkAllRead}
          onNavigateFromNotification={setActiveSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Admin Dashboard */}
          {activeSection === 'dashboard' && isAdmin && (
            <>
              {/* Pending / Crucial Day Leave Alert Banner */}
              {pendingLeavesCount > 0 && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-card ${
                    crucialPendingLeaves.length > 0
                      ? 'border-red-300 bg-red-50'
                      : 'border-amber-200 bg-amber-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        crucialPendingLeaves.length > 0
                          ? 'text-red-600'
                          : 'text-amber-600'
                      }`}
                    />
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          crucialPendingLeaves.length > 0
                            ? 'text-red-900'
                            : 'text-amber-900'
                        }`}
                      >
                        {crucialPendingLeaves.length > 0
                          ? `Action Required: ${crucialPendingLeaves.length} Crucial Day Leave Alert${
                              crucialPendingLeaves.length === 1 ? '' : 's'
                            } (${pendingLeavesCount} pending)`
                          : `${pendingLeavesCount} Pending Faculty/Teacher Leave Request${
                              pendingLeavesCount === 1 ? '' : 's'
                            }`}
                      </p>
                      <p
                        className={`mt-0.5 text-xs ${
                          crucialPendingLeaves.length > 0
                            ? 'text-red-700'
                            : 'text-amber-800'
                        }`}
                      >
                        {crucialPendingLeaves.length > 0
                          ? 'One or more absent teachers have no available substitute. Review before approving or rejecting.'
                          : 'Open Leave Requests to view the recommended substitute teacher and approve or reject.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('leaves')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white ${
                      crucialPendingLeaves.length > 0
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-amber-600 hover:bg-amber-700'
                    }`}
                  >
                    Review Leave Inbox
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <StatsCards
                totalClasses={timetable.length}
                activeDisruptions={activeDisruptions.length}
                resolvedClasses={resolvedClassesCount}
                timetableConflicts={totalConflicts}
              />

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="space-y-6 xl:col-span-8">
                  <DisruptionCentre
                    message={message}
                    onMessageChange={setMessage}
                    onSubmit={handleAnalyseAndRescue}
                    onResetDemo={handleResetDemo}
                    isAnalysing={isAnalysing}
                    lastApiResponse={lastApiResponse}
                    activeDisruptions={activeDisruptions}
                  />
                  <ResolutionSummary result={latestResult} />
                </div>

                <div className="space-y-6 xl:col-span-4">
                  <ConflictCheckPanel validation={validation} />
                  <NoticePanel notices={notices} />
                </div>
              </div>

              <WeeklyTimetable
                timetable={timetable}
                isValid={validation.isValid && unresolvedClassesCount === 0}
                totalClashes={totalConflicts}
              />

              <LabsAndClassroomsPanel
                timetable={timetable}
                activeDisruptions={activeDisruptions}
                isAdmin={true}
                onReportOutage={handleReportRoomOutage}
              />

              <ResolutionHistoryPanel history={history} />
            </>
          )}

          {/* Faculty / Teacher Dashboard */}
          {activeSection === 'dashboard' && !isAdmin && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>My Classes Today</span>
                    <Clock className="h-4 w-4 text-electric-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
                    {myClassesToday.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Assigned to {currentUser.name}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-card">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Pending Requests</span>
                    <CalendarOff className="h-4 w-4 text-amber-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-amber-700 tabular-nums">
                    {pendingLeavesCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Awaiting {adminDisplayName}&apos;s review
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-card">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>Approved Leaves</span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-emerald-700 tabular-nums">
                    {
                      leaveRequests.filter(
                        (r) =>
                          r.requesterId === currentUser.id &&
                          r.status === 'approved'
                      ).length
                    }
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Auto-substituted if needed
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>College Spaces</span>
                    <Building2 className="h-4 w-4 text-electric-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900 tabular-nums">
                    5
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    3 Classrooms · 2 Labs
                  </p>
                </div>
              </div>

              <LeaveRequestsPanel
                currentUser={currentUser}
                adminDisplayName={adminDisplayName}
                timetable={timetable}
                activeDisruptions={activeDisruptions}
                leaveRequests={leaveRequests}
                onSubmitLeave={handleSubmitLeave}
                onApproveLeave={handleApproveLeave}
                onRejectLeave={handleRejectLeave}
              />

              <WeeklyTimetable
                timetable={timetable}
                isValid={validation.isValid && unresolvedClassesCount === 0}
                totalClashes={totalConflicts}
                currentFacultyKey={currentUser.facultyKey}
              />
            </>
          )}

          {activeSection === 'timetable' && (
            <>
              <StatsCards
                totalClasses={timetable.length}
                activeDisruptions={activeDisruptions.length}
                resolvedClasses={resolvedClassesCount}
                timetableConflicts={totalConflicts}
              />
              <WeeklyTimetable
                timetable={timetable}
                isValid={validation.isValid && unresolvedClassesCount === 0}
                totalClashes={totalConflicts}
                currentFacultyKey={currentUser.facultyKey}
              />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ConflictCheckPanel validation={validation} />
                <NoticePanel notices={notices} />
              </div>
            </>
          )}

          {activeSection === 'spaces' && (
            <LabsAndClassroomsPanel
              timetable={timetable}
              activeDisruptions={activeDisruptions}
              isAdmin={Boolean(isAdmin)}
              onReportOutage={isAdmin ? handleReportRoomOutage : undefined}
            />
          )}

          {activeSection === 'leaves' && (
            <LeaveRequestsPanel
              currentUser={currentUser}
              adminDisplayName={adminDisplayName}
              timetable={timetable}
              activeDisruptions={activeDisruptions}
              leaveRequests={leaveRequests}
              onSubmitLeave={handleSubmitLeave}
              onApproveLeave={handleApproveLeave}
              onRejectLeave={handleRejectLeave}
            />
          )}

          {activeSection === 'disruption' && isAdmin && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="space-y-6 xl:col-span-8">
                <DisruptionCentre
                  message={message}
                  onMessageChange={setMessage}
                  onSubmit={handleAnalyseAndRescue}
                  onResetDemo={handleResetDemo}
                  isAnalysing={isAnalysing}
                  lastApiResponse={lastApiResponse}
                  activeDisruptions={activeDisruptions}
                />
                <ResolutionSummary result={latestResult} />
              </div>
              <div className="space-y-6 xl:col-span-4">
                <ConflictCheckPanel validation={validation} />
                <NoticePanel notices={notices} />
              </div>
            </div>
          )}

          {activeSection === 'history' && (
            <>
              <ResolutionHistoryPanel history={history} />
              <NoticePanel notices={notices} />
            </>
          )}

          {activeSection === 'settings' && (
            <SettingsPanel
              isAdmin={Boolean(isAdmin)}
              adminDisplayName={adminDisplayName}
              onUpdateAdminName={handleUpdateAdminName}
              engineHealthy={engineHealthy}
              healthUptimeSeconds={healthUptimeSeconds}
              timetable={timetable}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
