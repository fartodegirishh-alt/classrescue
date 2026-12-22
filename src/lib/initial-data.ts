import {
  FacultyResource,
  RoomResource,
  TimeSlotId,
  TimeSlotMeta,
  TimetableEntry,
} from '@/types/timetable';

export const APP_META = {
  name: 'ClassRescue',
  tagline: 'Rescue your timetable. Instantly.',
  date: '22 December 2026',
  department: 'Computer Engineering',
  college: "JSPM's RSCOE, Pune",
  systemStatus: 'Operational',
} as const;

export const TIME_SLOTS: TimeSlotMeta[] = [
  {
    id: '10-11',
    label: '10–11',
    displayRange: '10:00 AM–11:00 AM',
    startHour: 10,
    endHour: 11,
  },
  {
    id: '11-12',
    label: '11–12',
    displayRange: '11:00 AM–12:00 PM',
    startHour: 11,
    endHour: 12,
  },
  {
    id: '12-13',
    label: '12–1',
    displayRange: '12:00 PM–1:00 PM',
    startHour: 12,
    endHour: 13,
  },
];

export const SLOT_MAP: Record<TimeSlotId, TimeSlotMeta> = TIME_SLOTS.reduce(
  (acc, slot) => {
    acc[slot.id] = slot;
    return acc;
  },
  {} as Record<TimeSlotId, TimeSlotMeta>
);

export const INITIAL_TIMETABLE: TimetableEntry[] = [
  {
    id: 'sya-dsa-10',
    slot: '10-11',
    className: 'SY-A',
    subject: 'DSA',
    faculty: 'Patil',
    room: '301',
    isLab: false,
    status: 'normal',
    original: { slot: '10-11', faculty: 'Patil', room: '301' },
  },
  {
    id: 'sya-dbms-lab-11',
    slot: '11-12',
    className: 'SY-A',
    subject: 'DBMS Lab',
    faculty: 'Kulkarni',
    room: 'Lab 2',
    isLab: true,
    status: 'normal',
    original: { slot: '11-12', faculty: 'Kulkarni', room: 'Lab 2' },
  },
  {
    id: 'syb-dsa-11',
    slot: '11-12',
    className: 'SY-B',
    subject: 'DSA',
    faculty: 'Patil',
    room: '302',
    isLab: false,
    status: 'normal',
    original: { slot: '11-12', faculty: 'Patil', room: '302' },
  },
  {
    id: 'syb-maths-12',
    slot: '12-13',
    className: 'SY-B',
    subject: 'Maths',
    faculty: 'Joshi',
    room: '302',
    isLab: false,
    status: 'normal',
    original: { slot: '12-13', faculty: 'Joshi', room: '302' },
  },
];

/**
 * Exact declared resource availability from project specification.
 * Note: No other faculty or rooms are invented.
 * Resources initially scheduled in INITIAL_TIMETABLE are occupied during
 * those slots unless released by a move or disruption.
 */
export const FACULTY_RESOURCES: FacultyResource[] = [
  {
    name: 'Patil',
    title: 'Patil Sir',
    declaredFreeSlots: [],
  },
  {
    name: 'Joshi',
    title: 'Joshi Sir',
    declaredFreeSlots: ['10-11', '11-12'],
  },
  {
    name: 'Deshmukh',
    title: 'Deshmukh Sir',
    declaredFreeSlots: ['11-12', '12-13'],
  },
  {
    name: 'Kulkarni',
    title: 'Kulkarni Sir',
    declaredFreeSlots: ['12-13'],
  },
];

export const ROOM_RESOURCES: RoomResource[] = [
  {
    id: '301',
    label: 'Room 301',
    type: 'classroom',
    declaredFreeSlots: [],
  },
  {
    id: '302',
    label: 'Room 302',
    type: 'classroom',
    declaredFreeSlots: [],
  },
  {
    id: '303',
    label: 'Room 303',
    type: 'classroom',
    declaredFreeSlots: ['10-11', '11-12', '12-13'],
  },
  {
    id: 'Lab 1',
    label: 'Lab 1',
    type: 'laboratory',
    declaredFreeSlots: ['12-13'],
  },
  {
    id: 'Lab 2',
    label: 'Lab 2',
    type: 'laboratory',
    declaredFreeSlots: [],
  },
];

export const DEMO_SCENARIOS = {
  patilLeave: 'Patil sir is on leave after 11',
  lab2Failure: 'Lab 2 PCs are down today',
} as const;

export function cloneInitialTimetable(): TimetableEntry[] {
  return INITIAL_TIMETABLE.map((entry) => ({
    ...entry,
    original: { ...entry.original },
  }));
}

export function formatRoomLabel(room: string): string {
  if (/^lab\b/i.test(room) || /^room\b/i.test(room)) {
    return room;
  }
  return `Room ${room}`;
}

export function formatSlotLabel(slot: TimeSlotId): string {
  return SLOT_MAP[slot]?.label ?? slot;
}

export function formatSlotRange(slot: TimeSlotId): string {
  return SLOT_MAP[slot]?.displayRange ?? slot;
}

export function formatHourRangeToSlots(
  fromHourStr: string,
  untilHourStr: string
): TimeSlotId[] {
  const from = parseHourValue(fromHourStr);
  const until = parseHourValue(untilHourStr);
  if (from === null || until === null || until <= from) {
    return [];
  }
  return TIME_SLOTS.filter(
    (slot) => slot.startHour < until && slot.endHour > from
  ).map((slot) => slot.id);
}

export function parseHourValue(raw: string): number | null {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, '');
  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?(am|pm)?$/);
  if (!match) return null;
  let hour = parseInt(match[1], 10);
  const suffix = match[3];
  if (suffix === 'pm' && hour < 12) hour += 12;
  if (suffix === 'am' && hour === 12) hour = 0;
  // Normalize college schedule 1 -> 13 (1:00 PM)
  if (hour === 1 && !suffix) hour = 13;
  if (hour === 2 && !suffix) hour = 14;
  return hour;
}

export function normalizeFacultyName(name: string): string {
  return name
    .trim()
    .replace(/\b(sir|ma'am|madam|prof\.?|dr\.?)\b/gi, '')
    .trim();
}

export function normalizeRoomName(name: string): string {
  const trimmed = name.trim();
  const labMatch = trimmed.match(/^(?:computer\s+)?lab(?:oratory)?\s*(\d+)$/i);
  if (labMatch) return `Lab ${labMatch[1]}`;
  const roomMatch = trimmed.match(/^(?:room|class\s*room|hall)\s*(\d+)$/i);
  if (roomMatch) return roomMatch[1];
  return trimmed;
}

export function getRoomMeta(roomId: string): RoomResource | undefined {
  const normalized = normalizeRoomName(roomId).toLowerCase();
  return ROOM_RESOURCES.find((r) => r.id.toLowerCase() === normalized);
}

export function getFacultyMeta(facultyName: string): FacultyResource | undefined {
  const normalized = normalizeFacultyName(facultyName).toLowerCase();
  return FACULTY_RESOURCES.find((f) => f.name.toLowerCase() === normalized);
}
