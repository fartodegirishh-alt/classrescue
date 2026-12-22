'use client';

import React from 'react';
import {
  CheckCircle2,
  Cpu,
  Download,
  FlaskConical,
  RotateCcw,
  Server,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  FACULTY_RESOURCES,
  ROOM_RESOURCES,
  formatSlotLabel,
} from '@/lib/initial-data';
import { TimetableEntry } from '@/types/timetable';

interface SettingsPanelProps {
  isAdmin: boolean;
  adminDisplayName: string;
  onUpdateAdminName: (name: string) => void;
  engineHealthy: boolean | null;
  healthUptimeSeconds: number | null;
  timetable: TimetableEntry[];
  onResetDemo: () => void;
}

export function SettingsPanel({
  isAdmin,
  adminDisplayName,
  onUpdateAdminName,
  engineHealthy,
  healthUptimeSeconds,
  timetable,
  onResetDemo,
}: SettingsPanelProps) {
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(timetable, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'classrescue-timetable-2026-12-22.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Admin Profile Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <h2 className="text-base font-semibold text-slate-900">
          Administrator Profile
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          The current admin name is displayed prominently in the top header bar
          across all profiles.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={adminDisplayName}
            disabled={!isAdmin}
            onChange={(e) => onUpdateAdminName(e.target.value)}
            placeholder="Enter admin display name"
            className="w-full max-w-sm rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20 disabled:cursor-not-allowed disabled:opacity-70"
          />
          {!isAdmin && (
            <span className="text-xs text-slate-400">
              Only the Admin profile can update this name.
            </span>
          )}
        </div>
      </div>

      {/* Local Engine & Container Runtime */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Self-Contained Runtime &amp; Health Status
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Both the NLP parser and constraint-checking scheduling engine run
              100% locally inside the container with zero external AI API calls.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
              engineHealthy
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                : engineHealthy === false
                  ? 'bg-red-50 text-red-700 ring-red-200'
                  : 'bg-slate-100 text-slate-600 ring-slate-200'
            }`}
          >
            {engineHealthy ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Healthy (/api/health OK)
              </>
            ) : engineHealthy === false ? (
              <>
                <XCircle className="h-3.5 w-3.5" />
                Health Check Unreachable
              </>
            ) : (
              <>
                <Cpu className="h-3.5 w-3.5" />
                Checking...
              </>
            )}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Cpu className="h-3.5 w-3.5 text-electric-600" />
              Parser Engine
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              Local Deterministic NLP
            </p>
            <p className="text-[11px] text-slate-500">
              External AI APIs: Disabled
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Server className="h-3.5 w-3.5 text-electric-600" />
              Health Endpoint
            </div>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
              GET /api/health
            </p>
            <p className="text-[11px] text-slate-500">
              {healthUptimeSeconds !== null
                ? `Container uptime: ${healthUptimeSeconds}s`
                : 'Cloud Run probe compatible'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Deployment Target
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              Google Cloud Run
            </p>
            <p className="text-[11px] text-slate-500">
              Standalone Next.js Docker build
            </p>
          </div>
        </div>
      </div>

      {/* Exact Resource Availability Matrix */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-electric-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Faculty Availability
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Declared extra availability beyond initially assigned lectures.
          </p>
          <ul className="mt-4 divide-y divide-slate-100 text-xs">
            {FACULTY_RESOURCES.map((faculty) => (
              <li
                key={faculty.name}
                className="flex items-center justify-between py-2.5"
              >
                <span className="font-semibold text-slate-800">
                  {faculty.title}
                </span>
                {faculty.declaredFreeSlots.length > 0 ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    Free: {faculty.declaredFreeSlots.map(formatSlotLabel).join(', ')}
                  </span>
                ) : (
                  <span className="text-slate-400">
                    No extra free slots declared
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-electric-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Rooms &amp; Laboratories
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Lab classes are strictly restricted to laboratory spaces.
          </p>
          <ul className="mt-4 divide-y divide-slate-100 text-xs">
            {ROOM_RESOURCES.map((room) => (
              <li
                key={room.id}
                className="flex items-center justify-between py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">
                    {room.label}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-500">
                    {room.type}
                  </span>
                </div>
                {room.declaredFreeSlots.length > 0 ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    Free: {room.declaredFreeSlots.map(formatSlotLabel).join(', ')}
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Baseline occupied only
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Data Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            State &amp; Export Controls
          </h3>
          <p className="text-xs text-slate-500">
            All state is held locally in React memory (no database required).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export Timetable JSON
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo State
          </button>
        </div>
      </div>
    </div>
  );
}
