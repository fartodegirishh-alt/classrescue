'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  Cpu,
  Info,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { APP_META } from '@/lib/initial-data';
import { AppNotification, NavSection, UserAccount } from '@/types/timetable';

interface HeaderProps {
  currentUser: UserAccount;
  adminDisplayName: string;
  activeSection: NavSection;
  engineHealthy: boolean | null;
  conflictCount: number;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onNavigateFromNotification: (section: NavSection) => void;
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
}

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Operations Dashboard',
    subtitle: 'Real-time disruption detection, leave alerts, and timetable recovery.',
  },
  timetable: {
    title: 'Weekly Timetable',
    subtitle:
      'Horizontal Monday–Friday schedule with assigned teachers, rooms, and live Tuesday updates.',
  },
  spaces: {
    title: 'Labs & Classrooms',
    subtitle:
      'Live availability overview of every classroom and laboratory on campus.',
  },
  leaves: {
    title: 'Leave Requests & Approvals',
    subtitle:
      'Submit absences, detect crucial days, and approve clash-free substitutions.',
  },
  disruption: {
    title: 'Disruption Centre',
    subtitle:
      'Report leave, room closures, or lab outages in plain English to auto-rescue classes.',
  },
  history: {
    title: 'Resolution History',
    subtitle:
      'Audit trail of every disruption, assignment change, reason, and student notice.',
  },
  settings: {
    title: 'Settings & Resources',
    subtitle:
      'Admin profile, resource availability matrix, local engine health, and export tools.',
  },
};

export function Header({
  currentUser,
  adminDisplayName,
  activeSection,
  engineHealthy,
  conflictCount,
  notifications,
  onMarkAllRead,
  onNavigateFromNotification,
  onOpenMobileMenu,
  onSignOut,
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const meta = SECTION_TITLES[activeSection];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const isAdmin = currentUser.role === 'admin';

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top Admin & Account Identity Strip */}
      <div className="border-b border-slate-100 bg-navy-950 px-4 py-1.5 text-xs text-slate-200 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-electric-400" />
              Current Admin: <span className="text-electric-200">{adminDisplayName}</span>
            </span>
            <span className="hidden text-slate-600 sm:inline">|</span>
            <span className="hidden text-slate-400 sm:inline">
              {APP_META.department} · {APP_META.college}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-300">
              Signed in as{' '}
              <strong className="text-white">{currentUser.name}</strong>{' '}
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                {currentUser.roleLabel}
              </span>
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-red-500/30"
            >
              <LogOut className="h-3 w-3" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="mt-0.5 rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {activeSection === 'dashboard' && !isAdmin
                ? `Welcome, ${currentUser.name}`
                : meta.title}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {activeSection === 'dashboard' && !isAdmin
                ? `${currentUser.roleLabel} portal — view your schedule and notify ${adminDisplayName} of absences.`
                : meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-700">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            {APP_META.date}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold ring-1 ring-inset ${
              engineHealthy === false
                ? 'bg-red-50 text-red-700 ring-red-200'
                : 'bg-electric-50 text-electric-700 ring-electric-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            {engineHealthy === null
              ? 'Checking Engine...'
              : engineHealthy
                ? 'Local NLP Engine'
                : 'Health Check Failed'}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold ring-1 ring-inset ${
              conflictCount === 0
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                : 'bg-red-50 text-red-700 ring-red-200'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                conflictCount === 0 ? 'bg-emerald-500' : 'bg-red-500'
              }`}
            />
            {conflictCount === 0
              ? `System: ${APP_META.systemStatus}`
              : `${conflictCount} Conflict${conflictCount === 1 ? '' : 's'}`}
          </span>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Toggle notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setNotifOpen(false)}
                />
                <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Notifications
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {unreadCount} unread
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="text-[11px] font-semibold text-electric-600 hover:text-electric-700"
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-slate-500">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (n.linkedSection) {
                              onNavigateFromNotification(n.linkedSection);
                            }
                            setNotifOpen(false);
                          }}
                          className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                            n.read ? 'bg-white' : 'bg-electric-50/40'
                          }`}
                        >
                          {n.severity === 'critical' ? (
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                          ) : n.severity === 'success' ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : n.severity === 'warning' ? (
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          ) : (
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-xs font-semibold text-slate-900">
                                {n.title}
                              </p>
                              <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">
                                {n.createdAt}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                              {n.message}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
