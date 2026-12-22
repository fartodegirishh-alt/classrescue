import {
  formatHourRangeToSlots,
  formatRoomLabel,
  formatSlotLabel,
} from '@/lib/initial-data';
import { resolveDisruption } from '@/lib/resolution-engine';
import {
  ActiveDisruption,
  DisruptionAnalysis,
  EngineResolutionResult,
  LeavePreviewClass,
  LeaveTimeOption,
  TimetableEntry,
} from '@/types/timetable';

export const LEAVE_TIME_OPTIONS: Array<{
  value: LeaveTimeOption;
  label: string;
  description: string;
  from: string;
  until: string;
}> = [
  {
    value: 'full-day',
    label: 'Full Day (10–1)',
    description: 'Absent across all three scheduled periods',
    from: '10',
    until: '13',
  },
  {
    value: 'after-11',
    label: 'After 11 (11–1)',
    description: 'Unavailable from 11:00 AM onwards',
    from: '11',
    until: '13',
  },
  {
    value: '10-11',
    label: '10–11 Slot',
    description: '10:00 AM–11:00 AM only',
    from: '10',
    until: '11',
  },
  {
    value: '11-12',
    label: '11–12 Slot',
    description: '11:00 AM–12:00 PM only',
    from: '11',
    until: '12',
  },
  {
    value: '12-13',
    label: '12–1 Slot',
    description: '12:00 PM–1:00 PM only',
    from: '12',
    until: '13',
  },
];

export function getTimeOptionMeta(option: LeaveTimeOption) {
  return (
    LEAVE_TIME_OPTIONS.find((item) => item.value === option) ??
    LEAVE_TIME_OPTIONS[0]
  );
}

export function formatReadableDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export interface LeaveImpactPreview {
  analysis: DisruptionAnalysis;
  resolution: EngineResolutionResult;
  isCrucialDay: boolean;
  crucialReason?: string;
  affectedClassesPreview: LeavePreviewClass[];
}

/**
 * Performs a dry-run of the resolution engine for a proposed faculty/teacher
 * leave request WITHOUT mutating the live timetable. Explains exactly which
 * substitute teacher is chosen (and why), or flags a Crucial Day if none exist.
 */
export function previewLeaveImpact(
  facultyKey: string,
  from: string,
  until: string,
  currentTimetable: TimetableEntry[],
  activeDisruptions: ActiveDisruption[],
  isToday: boolean
): LeaveImpactPreview {
  const slots = formatHourRangeToSlots(from, until);

  const affectedEntries = isToday
    ? currentTimetable.filter(
        (e) =>
          slots.includes(e.slot) &&
          e.faculty.toLowerCase() === facultyKey.toLowerCase()
      )
    : [];

  const analysis: DisruptionAnalysis = {
    resource: facultyKey,
    resourceType: 'faculty',
    unavailableFrom: from,
    unavailableUntil: until,
    affectedClasses: Array.from(new Set(affectedEntries.map((e) => e.className))),
  };

  if (!isToday) {
    return {
      analysis,
      resolution: {
        updatedTimetable: currentTimetable,
        changes: [],
        notices: [],
        validation: {
          isValid: true,
          facultyClashes: [],
          classClashes: [],
          roomClashes: [],
          totalClashes: 0,
        },
        allResolved: true,
        anyResolved: false,
        summaryMessage:
          'Future date leave request recorded. Live timetable for 22 December 2026 is not affected.',
      },
      isCrucialDay: false,
      affectedClassesPreview: [],
    };
  }

  // Run dry-run against current timetable + active constraints
  const resolution = resolveDisruption(
    currentTimetable,
    activeDisruptions,
    analysis
  );

  const affectedClassesPreview: LeavePreviewClass[] = resolution.changes.map(
    (change) => {
      if (change.outcome === 'resolved' && change.newAssignment) {
        const chosenSub = change.newAssignment.faculty;
        const otherClassesCount = currentTimetable.filter(
          (e) =>
            e.id !== change.entryId &&
            e.faculty.toLowerCase() === chosenSub.toLowerCase()
        ).length;

        const keptSlot = change.oldAssignment.slot === change.newAssignment.slot;
        const keptRoom =
          change.oldAssignment.room.toLowerCase() ===
          change.newAssignment.room.toLowerCase();

        const selectionDetails: string[] = [
          `${chosenSub} is free during ${formatSlotLabel(change.newAssignment.slot)}`,
          keptSlot
            ? 'preserves the original time slot'
            : `moved from ${formatSlotLabel(change.oldAssignment.slot)} to ${formatSlotLabel(change.newAssignment.slot)} to avoid clashes`,
          keptRoom
            ? `retains ${formatRoomLabel(change.newAssignment.room)}`
            : `uses available ${formatRoomLabel(change.newAssignment.room)}`,
          otherClassesCount === 0
            ? 'has the lowest workload today (0 other classes assigned)'
            : `has balanced workload (${otherClassesCount} other ${
                otherClassesCount === 1 ? 'class' : 'classes'
              } today)`,
          'passes all 3 clash checks (Faculty, Class, Room)',
        ];

        return {
          entryId: change.entryId,
          className: change.className,
          subject: change.subject,
          originalSlot: change.oldAssignment.slot,
          originalRoom: change.oldAssignment.room,
          originalFaculty: change.oldAssignment.faculty,
          canSubstitute: true,
          proposedFaculty: change.newAssignment.faculty,
          proposedRoom: change.newAssignment.room,
          proposedSlot: change.newAssignment.slot,
          selectionReason: `${chosenSub} was selected because ${selectionDetails.join(', ')}.`,
        };
      }

      return {
        entryId: change.entryId,
        className: change.className,
        subject: change.subject,
        originalSlot: change.oldAssignment.slot,
        originalRoom: change.oldAssignment.room,
        originalFaculty: change.oldAssignment.faculty,
        canSubstitute: false,
        selectionReason: `No substitute teacher is free and clash-free for ${change.className} ${change.subject} (${formatSlotLabel(change.oldAssignment.slot)}) under current availability and active disruptions.`,
      };
    }
  );

  const unresolvedItems = affectedClassesPreview.filter(
    (item) => !item.canSubstitute
  );
  const isCrucialDay = unresolvedItems.length > 0;
  const crucialReason = isCrucialDay
    ? `Crucial Day Alert: No substitute teacher is available for ${unresolvedItems
        .map(
          (i) =>
            `${i.className} ${i.subject} (${formatSlotLabel(i.originalSlot)})`
        )
        .join(', ')}. Review carefully before approving or rejecting this leave.`
    : undefined;

  return {
    analysis,
    resolution,
    isCrucialDay,
    crucialReason,
    affectedClassesPreview,
  };
}
