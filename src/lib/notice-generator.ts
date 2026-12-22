import { formatRoomLabel, formatSlotLabel, formatSlotRange } from '@/lib/initial-data';
import { EntrySnapshot, TimeSlotId } from '@/types/timetable';

interface NoticeParams {
  className: string;
  subject: string;
  isLab: boolean;
  oldAssignment: EntrySnapshot;
  newAssignment: EntrySnapshot;
}

function formatFacultyTitle(name: string): string {
  return /\b(sir|ma'am|madam|prof\.?|dr\.?)$/i.test(name.trim())
    ? name.trim()
    : `${name.trim()} Sir`;
}

function formatFromTo(slot: TimeSlotId): string {
  const range = formatSlotRange(slot);
  const [start, end] = range.split('–');
  return start && end ? `${start} to ${end}` : range;
}

export function generateStudentNotice(params: NoticeParams): string {
  const { className, subject, isLab, oldAssignment, newAssignment } = params;
  const facultyTitle = formatFacultyTitle(newAssignment.faculty);
  const roomLabel = formatRoomLabel(newAssignment.room);

  const timeChanged = oldAssignment.slot !== newAssignment.slot;
  const facultyChanged = oldAssignment.faculty !== newAssignment.faculty;
  const roomChanged = oldAssignment.room !== newAssignment.room;

  if (isLab && timeChanged) {
    return `NOTICE: ${className} ${subject} has been rescheduled to ${formatSlotRange(
      newAssignment.slot
    )} in ${roomLabel} under ${facultyTitle}.`;
  }

  if (isLab && !timeChanged && roomChanged && !facultyChanged) {
    return `NOTICE: ${className} ${subject} scheduled from ${formatFromTo(
      newAssignment.slot
    )} has been shifted to ${roomLabel} under ${facultyTitle}.`;
  }

  if (!timeChanged && facultyChanged && !roomChanged) {
    return `NOTICE: ${className} ${subject} lecture scheduled from ${formatFromTo(
      newAssignment.slot
    )} will now be conducted by ${facultyTitle} in ${roomLabel}.`;
  }

  if (!timeChanged && roomChanged && facultyChanged) {
    return `NOTICE: ${className} ${subject} lecture scheduled from ${formatFromTo(
      newAssignment.slot
    )} will now be conducted by ${facultyTitle} in ${roomLabel}.`;
  }

  if (!timeChanged && roomChanged) {
    return `NOTICE: ${className} ${subject} lecture scheduled from ${formatFromTo(
      newAssignment.slot
    )} has been shifted to ${roomLabel} (${facultyTitle}).`;
  }

  if (timeChanged && facultyChanged) {
    return `NOTICE: ${className} ${subject} has been rescheduled from ${formatSlotLabel(
      oldAssignment.slot
    )} to ${formatSlotRange(
      newAssignment.slot
    )} and will be conducted by ${facultyTitle} in ${roomLabel}.`;
  }

  return `NOTICE: ${className} ${subject} has been updated to ${formatSlotRange(
    newAssignment.slot
  )} in ${roomLabel} under ${facultyTitle}.`;
}
