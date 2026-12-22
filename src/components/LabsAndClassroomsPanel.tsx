'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  FlaskConical,
  ShieldAlert,
} from 'lucide-react';
import {
  ROOM_RESOURCES,
  TIME_SLOTS,
  formatSlotLabel,
  normalizeRoomName,
} from '@/lib/initial-data';
import {
  ActiveDisruption,
  RoomResource,
  TimeSlotId,
  TimetableEntry,
} from '@/types/timetable';

interface LabsAndClassroomsPanelProps {
  timetable: TimetableEntry[];
  activeDisruptions: ActiveDisruption[];
  isAdmin: boolean;
  onReportOutage?: (roomLabel: string) => void;
}

type FilterTab = 'all' | 'classroom' | 'laboratory';

interface SlotState {
  status: 'occupied' | 'available' | 'blocked' | 'unscheduled';
  entry?: TimetableEntry;
  reason?: string;
}

function getSlotState(
  room: RoomResource,
  slotId: TimeSlotId,
  timetable: TimetableEntry[],
  activeDisruptions: ActiveDisruption[]
): SlotState {
  const blockedBy = activeDisruptions.find(
    (d) =>
      (d.analysis.resourceType === 'classroom' ||
        d.analysis.resourceType === 'laboratory') &&
      normalizeRoomName(d.analysis.resource).toLowerCase() ===
        room.id.toLowerCase() &&
      d.unavailableSlots.includes(slotId)
  );

  if (blockedBy) {
    return {
      status: 'blocked',
      reason: blockedBy.message,
    };
  }

  const occupant = timetable.find(
    (e) =>
      e.slot === slotId &&
      normalizeRoomName(e.room).toLowerCase() === room.id.toLowerCase()
  );

  if (occupant) {
    return { status: 'occupied', entry: occupant };
  }

  if (room.declaredFreeSlots.includes(slotId)) {
    return { status: 'available' };
  }

  return { status: 'unscheduled' };
}

export function LabsAndClassroomsPanel({
  timetable,
  activeDisruptions,
  isAdmin,
  onReportOutage,
}: LabsAndClassroomsPanelProps) {
  const [filter, setFilter] = useState<FilterTab>('all');

  const classrooms = ROOM_RESOURCES.filter((r) => r.type === 'classroom');
  const labs = ROOM_RESOURCES.filter((r) => r.type === 'laboratory');

  const visibleRooms =
    filter === 'all'
      ? ROOM_RESOURCES
      : ROOM_RESOURCES.filter((r) => r.type === filter);

  const blockedSpacesCount = ROOM_RESOURCES.filter((room) =>
    TIME_SLOTS.some(
      (slot) =>
        getSlotState(room, slot.id, timetable, activeDisruptions).status ===
        'blocked'
    )
  ).length;

  const totalOpenSlots = ROOM_RESOURCES.reduce(
    (sum, room) =>
      sum +
      TIME_SLOTS.filter(
        (slot) =>
          getSlotState(room, slot.id, timetable, activeDisruptions).status ===
          'available'
      ).length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Classrooms</span>
            <Building2 className="h-4 w-4 text-electric-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {classrooms.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Rooms 301, 302, 303
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Laboratories</span>
            <FlaskConical className="h-4 w-4 text-electric-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {labs.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Lab 1, Lab 2</p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Open Declared Slots</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {totalOpenSlots}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Ready for instant reassignment
          </p>
        </div>

        <div
          className={`rounded-2xl border bg-white p-4 shadow-card ${
            blockedSpacesCount > 0 ? 'border-red-200' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Unavailable Spaces</span>
            <AlertTriangle
              className={`h-4 w-4 ${
                blockedSpacesCount > 0 ? 'text-red-600' : 'text-slate-400'
              }`}
            />
          </div>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              blockedSpacesCount > 0 ? 'text-red-600' : 'text-slate-900'
            }`}
          >
            {blockedSpacesCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {blockedSpacesCount === 0
              ? 'All rooms & labs operational'
              : 'Affected by active disruptions'}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-card">
          {[
            { id: 'all' as FilterTab, label: `All Spaces (${ROOM_RESOURCES.length})` },
            { id: 'classroom' as FilterTab, label: `Classrooms (${classrooms.length})` },
            { id: 'laboratory' as FilterTab, label: `Laboratories (${labs.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-electric-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-electric-500" />
            Occupied
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            Unavailable
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            Unscheduled
          </span>
        </div>
      </div>

      {/* Space Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visibleRooms.map((room) => {
          const isLab = room.type === 'laboratory';
          const slotStates = TIME_SLOTS.map((slot) => ({
            slot,
            state: getSlotState(room, slot.id, timetable, activeDisruptions),
          }));

          const hasBlocked = slotStates.some((s) => s.state.status === 'blocked');
          const hasOccupied = slotStates.some((s) => s.state.status === 'occupied');
          const hasAvailable = slotStates.some(
            (s) => s.state.status === 'available'
          );

          return (
            <div
              key={room.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-card transition-all hover:shadow-card-hover ${
                hasBlocked ? 'border-red-200' : 'border-slate-200'
              }`}
            >
              {/* Card Header */}
              <div
                className={`flex items-start justify-between gap-3 border-b px-5 py-4 ${
                  hasBlocked
                    ? 'border-red-100 bg-red-50/70'
                    : isLab
                      ? 'border-electric-100 bg-electric-50/40'
                      : 'border-slate-100 bg-slate-50/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      hasBlocked
                        ? 'bg-red-100 text-red-600'
                        : isLab
                          ? 'bg-electric-100 text-electric-700'
                          : 'bg-navy-900/5 text-navy-900'
                    }`}
                  >
                    {isLab ? (
                      <FlaskConical className="h-5 w-5" />
                    ) : (
                      <Building2 className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {room.label}
                    </h3>
                    <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                      {isLab ? 'Laboratory Space' : 'Lecture Classroom'}
                    </span>
                  </div>
                </div>

                {hasBlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                    <AlertTriangle className="h-3 w-3" />
                    Alert
                  </span>
                ) : hasAvailable ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    Free Slots
                  </span>
                ) : hasOccupied ? (
                  <span className="inline-flex items-center rounded-full bg-electric-100 px-2.5 py-0.5 text-[11px] font-semibold text-electric-800 ring-1 ring-inset ring-electric-200">
                    In Use
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    Standby
                  </span>
                )}
              </div>

              {/* Slot Timeline */}
              <div className="flex-1 space-y-2.5 p-5">
                {slotStates.map(({ slot, state }) => (
                  <div
                    key={slot.id}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                      state.status === 'blocked'
                        ? 'border-red-200 bg-red-50/80 text-red-900'
                        : state.status === 'occupied'
                          ? 'border-electric-200 bg-electric-50/70 text-slate-900'
                          : state.status === 'available'
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                            : 'border-slate-200/80 bg-slate-50/60 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
                        <Clock className="h-3.5 w-3.5 opacity-70" />
                        {formatSlotLabel(slot.id)}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wide">
                        {state.status === 'blocked'
                          ? 'Unavailable'
                          : state.status === 'occupied'
                            ? 'Occupied'
                            : state.status === 'available'
                              ? 'Available'
                              : 'Not Declared Free'}
                      </span>
                    </div>

                    {state.status === 'occupied' && state.entry && (
                      <p className="mt-1 text-[11px] text-slate-700">
                        <span className="font-semibold">
                          {state.entry.className} · {state.entry.subject}
                        </span>{' '}
                        — {state.entry.faculty}
                      </p>
                    )}

                    {state.status === 'blocked' && (
                      <p className="mt-1 text-[11px] text-red-700">
                        {state.reason || 'Marked unavailable'}
                      </p>
                    )}

                    {state.status === 'available' && (
                      <p className="mt-1 text-[11px] text-emerald-800">
                        Eligible for {isLab ? 'lab sessions' : 'lectures'}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Optional Admin Action */}
              {isAdmin && onReportOutage && (
                <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => onReportOutage(room.label)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Report Issue in {room.label}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
