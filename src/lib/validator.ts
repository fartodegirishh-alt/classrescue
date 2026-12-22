import { formatRoomLabel, formatSlotLabel, getRoomMeta } from '@/lib/initial-data';
import { ClashIssue, TimeSlotId, TimetableEntry, ValidationResult } from '@/types/timetable';

/**
 * Constraint 1: No faculty member can teach two classes at the same time.
 */
export function checkFacultyClashes(timetable: TimetableEntry[]): ClashIssue[] {
  const clashes: ClashIssue[] = [];
  const buckets = new Map<string, TimetableEntry[]>();

  for (const entry of timetable) {
    const key = `${entry.slot}::${entry.faculty.trim().toLowerCase()}`;
    const existing = buckets.get(key) ?? [];
    existing.push(entry);
    buckets.set(key, existing);
  }

  for (const entries of Array.from(buckets.values())) {
    if (entries.length > 1) {
      const slot = entries[0].slot;
      const faculty = entries[0].faculty;
      clashes.push({
        type: 'faculty',
        slot,
        resource: faculty,
        entryIds: entries.map((e) => e.id),
        message: `${faculty} is double-booked during ${formatSlotLabel(slot)} (${entries
          .map((e) => `${e.className} ${e.subject}`)
          .join(' & ')}).`,
      });
    }
  }

  return clashes;
}

/**
 * Constraint 2: No student class can attend two lectures/labs at the same time.
 */
export function checkClassClashes(timetable: TimetableEntry[]): ClashIssue[] {
  const clashes: ClashIssue[] = [];
  const buckets = new Map<string, TimetableEntry[]>();

  for (const entry of timetable) {
    const key = `${entry.slot}::${entry.className.trim().toLowerCase()}`;
    const existing = buckets.get(key) ?? [];
    existing.push(entry);
    buckets.set(key, existing);
  }

  for (const entries of Array.from(buckets.values())) {
    if (entries.length > 1) {
      const slot = entries[0].slot;
      const className = entries[0].className;
      clashes.push({
        type: 'class',
        slot,
        resource: className,
        entryIds: entries.map((e) => e.id),
        message: `${className} has overlapping classes during ${formatSlotLabel(slot)} (${entries
          .map((e) => e.subject)
          .join(' & ')}).`,
      });
    }
  }

  return clashes;
}

/**
 * Constraint 3: No room/laboratory can host two classes at the same time.
 */
export function checkRoomClashes(timetable: TimetableEntry[]): ClashIssue[] {
  const clashes: ClashIssue[] = [];
  const buckets = new Map<string, TimetableEntry[]>();

  for (const entry of timetable) {
    const key = `${entry.slot}::${entry.room.trim().toLowerCase()}`;
    const existing = buckets.get(key) ?? [];
    existing.push(entry);
    buckets.set(key, existing);
  }

  for (const entries of Array.from(buckets.values())) {
    if (entries.length > 1) {
      const slot = entries[0].slot;
      const room = entries[0].room;
      clashes.push({
        type: 'room',
        slot,
        resource: room,
        entryIds: entries.map((e) => e.id),
        message: `${formatRoomLabel(room)} is double-booked during ${formatSlotLabel(slot)} (${entries
          .map((e) => `${e.className} ${e.subject}`)
          .join(' & ')}).`,
      });
    }
  }

  return clashes;
}

/**
 * Ensures laboratory classes are assigned strictly to laboratories and
 * theory lectures are assigned to classrooms.
 */
export function isRoomTypeCompatible(isLab: boolean, roomId: string): boolean {
  const meta = getRoomMeta(roomId);
  if (!meta) return false;
  return isLab ? meta.type === 'laboratory' : meta.type === 'classroom';
}

/**
 * Runs all three independent timetable constraints against a timetable state.
 */
export function validateTimetable(timetable: TimetableEntry[]): ValidationResult {
  const facultyClashes = checkFacultyClashes(timetable);
  const classClashes = checkClassClashes(timetable);
  const roomClashes = checkRoomClashes(timetable);
  const totalClashes =
    facultyClashes.length + classClashes.length + roomClashes.length;

  return {
    isValid: totalClashes === 0,
    facultyClashes,
    classClashes,
    roomClashes,
    totalClashes,
  };
}

/**
 * Returns whether an entry is currently conflicting with any active unavailability constraint.
 */
export function isSlotInList(slot: TimeSlotId, slots: TimeSlotId[]): boolean {
  return slots.includes(slot);
}
