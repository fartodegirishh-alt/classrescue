'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  FlaskConical,
  List,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { TimetableTable } from '@/components/TimetableTable';
import {
  FACULTY_RESOURCES,
  TIME_SLOTS,
  formatRoomLabel,
  formatSlotLabel,
} from '@/lib/initial-data';
import {
  WEEK_DAYS,
  WeeklyCellEntry,
  buildSubjectTeacherDirectory,
  buildWeeklyEntries,
} from '@/lib/weekly-data';
import { TimetableEntry } from '@/types/timetable';

interface WeeklyTimetableProps {
  timetable: TimetableEntry[];
  isValid: boolean;
  totalClashes: number;
  currentFacultyKey?: string;
}

type ViewMode = 'weekly' | 'today-list';
type ClassFilter = 'all' | 'SY-A' | 'SY-B';

function getSubjectAccent(subject: string, isLab: boolean): string {
  if (isLab) {
    return 'border-l-violet-500';
  }
  if (subject.toLowerCase().includes('dsa')) {
    return 'border-l-electric-600';
  }
  return 'border-l-sky-500';
}

function getFacultyBadge(name: string): string {
  return /\b(sir|ma'am|madam|prof\.?|dr\.?)$/i.test(name.trim())
    ? name.trim()
    : `${name.trim()} Sir`;
}

export function WeeklyTimetable({
  timetable,
  isValid,
  totalClashes,
  currentFacultyKey,
}: WeeklyTimetableProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('weekly');
  const [classFilter, setClassFilter] = useState<ClassFilter>('all');
  const [facultyFilter, setFacultyFilter] = useState<string>('all');

  const allWeeklyEntries = useMemo(
    () => buildWeeklyEntries(timetable),
    [timetable]
  );

  const subjectDirectory = useMemo(
    () => buildSubjectTeacherDirectory(allWeeklyEntries),
    [allWeeklyEntries]
  );

  const filteredEntries = useMemo(() => {
    return allWeeklyEntries.filter((entry) => {
      const classOk =
        classFilter === 'all' || entry.className === classFilter;
      const facultyOk =
        facultyFilter === 'all' ||
        entry.faculty.toLowerCase() === facultyFilter.toLowerCase();
      return classOk && facultyOk;
    });
  }, [allWeeklyEntries, classFilter, facultyFilter]);

  const modifiedTodayCount = timetable.filter(
    (e) => e.status === 'modified'
  ).length;

  const renderCellCard = (entry: WeeklyCellEntry, isLiveDay: boolean) => {
    const isModified = entry.status === 'modified';
    const isUnresolved = entry.status === 'unresolved';
    const facultyChanged =
      entry.original && entry.original.faculty !== entry.faculty;
    const roomChanged = entry.original && entry.original.room !== entry.room;
    const slotChanged = entry.original && entry.original.slot !== entry.slot;

    const cardSurface = isUnresolved
      ? 'border-red-300 bg-red-50/90 border-l-4 border-l-red-600'
      : isModified
        ? 'border-emerald-300 bg-emerald-50/90 border-l-4 border-l-emerald-600'
        : isLiveDay
          ? `border-electric-200/90 bg-white border-l-4 ${getSubjectAccent(
              entry.subject,
              entry.isLab
            )} shadow-sm`
          : `border-slate-200 bg-white border-l-4 ${getSubjectAccent(
              entry.subject,
              entry.isLab
            )}`;

    return (
      <div
        key={entry.id}
        title={
          entry.lastChangeReason ||
          entry.unresolvedReason ||
          `${entry.className} ${entry.subject} — ${getFacultyBadge(
            entry.faculty
          )} in ${formatRoomLabel(entry.room)}`
        }
        className={`rounded-xl border p-2.5 transition-all hover:shadow-card-hover ${cardSurface}`}
      >
        {/* Top Row: Class + Subject + Status */}
        <div className="flex items-start justify-between gap-1.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
                  entry.className === 'SY-A'
                    ? 'bg-navy-900 text-white'
                    : 'bg-electric-600 text-white'
                }`}
              >
                {entry.className}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                {entry.isLab && (
                  <FlaskConical className="h-3 w-3 shrink-0 text-violet-600" />
                )}
                {entry.subject}
              </span>
            </div>
          </div>

          {isModified && (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-800 ring-1 ring-inset ring-emerald-300">
              <CheckCircle2 className="h-2.5 w-2.5" />
              Updated
            </span>
          )}
          {isUnresolved && (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-red-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-red-700 ring-1 ring-inset ring-red-300">
              <AlertCircle className="h-2.5 w-2.5" />
              Alert
            </span>
          )}
        </div>

        {/* Assigned Teacher Row */}
        <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
          <User
            className={`h-3 w-3 shrink-0 ${
              facultyChanged ? 'text-emerald-700' : 'text-slate-400'
            }`}
          />
          <span
            className={
              facultyChanged ? 'text-emerald-800 font-bold' : 'text-slate-800'
            }
          >
            {getFacultyBadge(entry.faculty)}
          </span>
          {facultyChanged && entry.original && (
            <span className="truncate text-[10px] font-normal text-slate-500 line-through">
              {entry.original.faculty}
            </span>
          )}
        </div>

        {/* Room Row */}
        <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-slate-500">
          <span
            className={`inline-flex items-center gap-1 font-medium ${
              roomChanged ? 'text-emerald-800 font-semibold' : 'text-slate-500'
            }`}
          >
            <MapPin className="h-3 w-3 shrink-0" />
            {formatRoomLabel(entry.room)}
          </span>
          {slotChanged && entry.original && (
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-800">
              was {formatSlotLabel(entry.original.slot)}
            </span>
          )}
        </div>

        {/* Inline reason when live cell modified or unresolved */}
        {isModified && entry.lastChangeReason && (
          <p className="mt-1.5 border-t border-emerald-200/80 pt-1 text-[10px] leading-snug text-emerald-900/90">
            {entry.lastChangeReason}
          </p>
        )}
        {isUnresolved && entry.unresolvedReason && (
          <p className="mt-1.5 border-t border-red-200 pt-1 text-[10px] font-medium leading-snug text-red-700">
            {entry.unresolvedReason}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Main Timetable Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        {/* Card Header + Controls */}
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base font-semibold text-slate-900">
                Weekly Timetable Matrix
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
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
                    {totalClashes} Conflict{totalClashes === 1 ? '' : 's'}
                  </>
                )}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Monday–Friday horizontal grid with assigned teachers and rooms.{' '}
              <span className="font-semibold text-electric-700">
                Tuesday (22 Dec)
              </span>{' '}
              updates live whenever disruptions or leaves are approved
              {modifiedTodayCount > 0
                ? ` (${modifiedTodayCount} live update${
                    modifiedTodayCount === 1 ? '' : 's'
                  }).`
                : '.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Switcher */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'weekly'
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CalendarRange className="h-3.5 w-3.5" />
                Weekly Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('today-list')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'today-list'
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Today&apos;s List
              </button>
            </div>
          </div>
        </div>

        {/* Filter Bar (only for weekly matrix view) */}
        {viewMode === 'weekly' && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Class:
              </span>
              {(['all', 'SY-A', 'SY-B'] as ClassFilter[]).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setClassFilter(cls)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    classFilter === cls
                      ? 'bg-electric-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cls === 'all' ? 'All Classes' : cls}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Teacher:
              </span>
              <select
                aria-label="Filter timetable by teacher"
                value={facultyFilter}
                onChange={(e) => setFacultyFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              >
                <option value="all">All Teachers</option>
                {FACULTY_RESOURCES.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.title}
                  </option>
                ))}
              </select>

              {currentFacultyKey && (
                <button
                  type="button"
                  onClick={() =>
                    setFacultyFilter((prev) =>
                      prev === currentFacultyKey ? 'all' : currentFacultyKey
                    )
                  }
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    facultyFilter === currentFacultyKey
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {facultyFilter === currentFacultyKey
                    ? 'Showing My Classes'
                    : 'My Classes Only'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Content: Horizontal Weekly Matrix OR Today's Table */}
        {viewMode === 'today-list' ? (
          <div className="p-0">
            <TimetableTable
              timetable={timetable}
              isValid={isValid}
              totalClashes={totalClashes}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] table-fixed border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-950 text-white">
                  <th className="w-36 border-r border-white/10 px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Day / Period
                  </th>
                  {TIME_SLOTS.map((slot) => (
                    <th
                      key={slot.id}
                      className="border-r border-white/10 px-4 py-3.5 last:border-r-0"
                    >
                      <div className="text-sm font-bold tracking-tight text-white tabular-nums">
                        {slot.label}
                      </div>
                      <div className="text-[11px] font-medium text-slate-400">
                        {slot.displayRange}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {WEEK_DAYS.map((day) => {
                  const isToday = day.isLiveToday;
                  return (
                    <tr
                      key={day.id}
                      className={
                        isToday
                          ? 'bg-electric-50/40'
                          : 'bg-white even:bg-slate-50/40'
                      }
                    >
                      {/* Horizontal Day Header Column */}
                      <th
                        scope="row"
                        className={`border-r border-slate-200 px-4 py-4 align-top ${
                          isToday ? 'bg-electric-50/80' : ''
                        }`}
                      >
                        <div className="text-sm font-bold text-slate-900">
                          {day.label}
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-slate-500">
                          {day.dateLabel} 2026
                        </div>
                        {isToday && (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-electric-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                            Today · Live
                          </span>
                        )}
                      </th>

                      {/* Horizontal Time Slot Cells */}
                      {TIME_SLOTS.map((slot) => {
                        const cellEntries = filteredEntries
                          .filter(
                            (e) => e.day === day.id && e.slot === slot.id
                          )
                          .sort((a, b) =>
                            a.className.localeCompare(b.className)
                          );

                        return (
                          <td
                            key={`${day.id}-${slot.id}`}
                            className="border-r border-slate-200/80 p-3 align-top last:border-r-0"
                          >
                            {cellEntries.length === 0 ? (
                              <div className="flex h-full min-h-[76px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 text-center text-[11px] font-medium text-slate-400">
                                Free Slot
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {cellEntries.map((entry) =>
                                  renderCellCard(entry, isToday)
                                )}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Subject & Assigned Teachers Summary Strip */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-electric-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Subjects &amp; Assigned Teachers (Weekly Summary)
            </h3>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            Click a teacher filter above to highlight their periods
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {subjectDirectory.map((item) => (
            <div
              key={item.subject}
              className={`rounded-xl border border-slate-200 border-l-4 bg-slate-50/60 p-3.5 ${getSubjectAccent(
                item.subject,
                item.type === 'Laboratory'
              )}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    {item.type === 'Laboratory' && (
                      <FlaskConical className="h-3.5 w-3.5 text-violet-600" />
                    )}
                    {item.subject}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {item.type} · Classes: {item.classes.join(', ')}
                  </p>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200 tabular-nums">
                  {item.weeklyCount}/wk
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {item.teachers.map((teacher) => (
                  <span
                    key={teacher}
                    className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-inset ring-slate-200"
                  >
                    <User className="h-3 w-3 text-electric-600" />
                    {getFacultyBadge(teacher)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
