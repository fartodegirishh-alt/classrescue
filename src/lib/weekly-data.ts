import { TimeSlotId, TimetableEntry } from '@/types/timetable';

export type WeekDayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export interface WeekDayMeta {
  id: WeekDayId;
  label: string;
  shortLabel: string;
  dateLabel: string;
  isLiveToday: boolean;
}

export interface WeeklyCellEntry {
  id: string;
  day: WeekDayId;
  slot: TimeSlotId;
  className: 'SY-A' | 'SY-B';
  subject: string;
  faculty: string;
  room: string;
  isLab: boolean;
  // Optional live metadata synced from active Tuesday timetable state
  status?: TimetableEntry['status'];
  original?: TimetableEntry['original'];
  lastChangeReason?: string;
  unresolvedReason?: string;
}

export const WEEK_DAYS: WeekDayMeta[] = [
  {
    id: 'mon',
    label: 'Monday',
    shortLabel: 'Mon',
    dateLabel: '21 Dec',
    isLiveToday: false,
  },
  {
    id: 'tue',
    label: 'Tuesday',
    shortLabel: 'Tue',
    dateLabel: '22 Dec',
    isLiveToday: true,
  },
  {
    id: 'wed',
    label: 'Wednesday',
    shortLabel: 'Wed',
    dateLabel: '23 Dec',
    isLiveToday: false,
  },
  {
    id: 'thu',
    label: 'Thursday',
    shortLabel: 'Thu',
    dateLabel: '24 Dec',
    isLiveToday: false,
  },
  {
    id: 'fri',
    label: 'Friday',
    shortLabel: 'Fri',
    dateLabel: '25 Dec',
    isLiveToday: false,
  },
];

/**
 * Reference weekly timetable for Mon, Wed, Thu, Fri using strictly the
 * existing department subjects, teachers, classrooms, and labs with zero
 * faculty, class, or room clashes.
 * Tuesday (22 Dec 2026) is ALWAYS sourced live from the active React timetable
 * state so disruptions, leave approvals, and resets update it immediately.
 */
export const STATIC_WEEKLY_ENTRIES: WeeklyCellEntry[] = [
  // Monday (21 Dec)
  { id: 'mon-10-sya', day: 'mon', slot: '10-11', className: 'SY-A', subject: 'DSA', faculty: 'Patil', room: '301', isLab: false },
  { id: 'mon-10-syb', day: 'mon', slot: '10-11', className: 'SY-B', subject: 'Maths', faculty: 'Joshi', room: '302', isLab: false },
  { id: 'mon-11-sya', day: 'mon', slot: '11-12', className: 'SY-A', subject: 'Maths', faculty: 'Joshi', room: '303', isLab: false },
  { id: 'mon-11-syb', day: 'mon', slot: '11-12', className: 'SY-B', subject: 'DSA', faculty: 'Deshmukh', room: '302', isLab: false },
  { id: 'mon-12-sya', day: 'mon', slot: '12-13', className: 'SY-A', subject: 'DBMS Lab', faculty: 'Kulkarni', room: 'Lab 1', isLab: true },
  { id: 'mon-12-syb', day: 'mon', slot: '12-13', className: 'SY-B', subject: 'DSA', faculty: 'Patil', room: '301', isLab: false },

  // Wednesday (23 Dec)
  { id: 'wed-10-sya', day: 'wed', slot: '10-11', className: 'SY-A', subject: 'Maths', faculty: 'Joshi', room: '301', isLab: false },
  { id: 'wed-10-syb', day: 'wed', slot: '10-11', className: 'SY-B', subject: 'DSA', faculty: 'Deshmukh', room: '302', isLab: false },
  { id: 'wed-11-sya', day: 'wed', slot: '11-12', className: 'SY-A', subject: 'DSA', faculty: 'Patil', room: '303', isLab: false },
  { id: 'wed-11-syb', day: 'wed', slot: '11-12', className: 'SY-B', subject: 'DBMS Lab', faculty: 'Kulkarni', room: 'Lab 2', isLab: true },
  { id: 'wed-12-sya', day: 'wed', slot: '12-13', className: 'SY-A', subject: 'DSA', faculty: 'Deshmukh', room: '301', isLab: false },
  { id: 'wed-12-syb', day: 'wed', slot: '12-13', className: 'SY-B', subject: 'Maths', faculty: 'Joshi', room: '302', isLab: false },

  // Thursday (24 Dec)
  { id: 'thu-10-sya', day: 'thu', slot: '10-11', className: 'SY-A', subject: 'DSA', faculty: 'Patil', room: '301', isLab: false },
  { id: 'thu-10-syb', day: 'thu', slot: '10-11', className: 'SY-B', subject: 'DSA', faculty: 'Deshmukh', room: '303', isLab: false },
  { id: 'thu-11-sya', day: 'thu', slot: '11-12', className: 'SY-A', subject: 'Maths', faculty: 'Joshi', room: '302', isLab: false },
  { id: 'thu-11-syb', day: 'thu', slot: '11-12', className: 'SY-B', subject: 'DBMS Lab', faculty: 'Kulkarni', room: 'Lab 2', isLab: true },
  { id: 'thu-12-sya', day: 'thu', slot: '12-13', className: 'SY-A', subject: 'DBMS Lab', faculty: 'Kulkarni', room: 'Lab 1', isLab: true },
  { id: 'thu-12-syb', day: 'thu', slot: '12-13', className: 'SY-B', subject: 'Maths', faculty: 'Joshi', room: '302', isLab: false },

  // Friday (25 Dec)
  { id: 'fri-10-sya', day: 'fri', slot: '10-11', className: 'SY-A', subject: 'Maths', faculty: 'Joshi', room: '303', isLab: false },
  { id: 'fri-10-syb', day: 'fri', slot: '10-11', className: 'SY-B', subject: 'DSA', faculty: 'Patil', room: '302', isLab: false },
  { id: 'fri-11-sya', day: 'fri', slot: '11-12', className: 'SY-A', subject: 'DBMS Lab', faculty: 'Kulkarni', room: 'Lab 2', isLab: true },
  { id: 'fri-11-syb', day: 'fri', slot: '11-12', className: 'SY-B', subject: 'Maths', faculty: 'Joshi', room: '301', isLab: false },
  { id: 'fri-12-sya', day: 'fri', slot: '12-13', className: 'SY-A', subject: 'DSA', faculty: 'Deshmukh', room: '301', isLab: false },
  { id: 'fri-12-syb', day: 'fri', slot: '12-13', className: 'SY-B', subject: 'DSA', faculty: 'Patil', room: '302', isLab: false },
];

export interface SubjectTeacherMapping {
  subject: string;
  type: 'Lecture' | 'Laboratory';
  teachers: string[];
  classes: string[];
  weeklyCount: number;
}

export function buildWeeklyEntries(
  liveTodayTimetable: TimetableEntry[]
): WeeklyCellEntry[] {
  const liveTuesdayEntries: WeeklyCellEntry[] = liveTodayTimetable.map((e) => ({
    id: e.id,
    day: 'tue',
    slot: e.slot,
    className: e.className === 'SY-B' ? 'SY-B' : 'SY-A',
    subject: e.subject,
    faculty: e.faculty,
    room: e.room,
    isLab: e.isLab,
    status: e.status,
    original: e.original,
    lastChangeReason: e.lastChangeReason,
    unresolvedReason: e.unresolvedReason,
  }));

  return [...STATIC_WEEKLY_ENTRIES, ...liveTuesdayEntries];
}

export function buildSubjectTeacherDirectory(
  entries: WeeklyCellEntry[]
): SubjectTeacherMapping[] {
  const map = new Map<
    string,
    {
      subject: string;
      type: 'Lecture' | 'Laboratory';
      teachers: Set<string>;
      classes: Set<string>;
      weeklyCount: number;
    }
  >();

  for (const entry of entries) {
    const existing = map.get(entry.subject) ?? {
      subject: entry.subject,
      type: entry.isLab ? 'Laboratory' : 'Lecture',
      teachers: new Set<string>(),
      classes: new Set<string>(),
      weeklyCount: 0,
    };
    existing.teachers.add(entry.faculty);
    existing.classes.add(entry.className);
    existing.weeklyCount += 1;
    map.set(entry.subject, existing);
  }

  return Array.from(map.values()).map((item) => ({
    subject: item.subject,
    type: item.type,
    teachers: Array.from(item.teachers).sort(),
    classes: Array.from(item.classes).sort(),
    weeklyCount: item.weeklyCount,
  }));
}
