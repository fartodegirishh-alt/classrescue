import {
  FACULTY_RESOURCES,
  ROOM_RESOURCES,
  TIME_SLOTS,
  formatHourRangeToSlots,
  formatRoomLabel,
  formatSlotLabel,
  getFacultyMeta,
  getRoomMeta,
  normalizeFacultyName,
  normalizeRoomName,
} from '@/lib/initial-data';
import { generateStudentNotice } from '@/lib/notice-generator';
import { isRoomTypeCompatible, validateTimetable } from '@/lib/validator';
import {
  ActiveDisruption,
  DisruptionAnalysis,
  EngineResolutionResult,
  ResolutionChange,
  TimeSlotId,
  TimetableEntry,
} from '@/types/timetable';

interface Candidate {
  slot: TimeSlotId;
  faculty: string;
  room: string;
  score: number;
  reason: string;
}

/**
 * Checks whether a resource is explicitly blocked by any active or incoming disruption.
 */
function isResourceBlocked(
  resourceType: 'faculty' | 'room',
  resourceName: string,
  slot: TimeSlotId,
  activeDisruptions: ActiveDisruption[],
  currentAnalysis: DisruptionAnalysis,
  currentBlockedSlots: TimeSlotId[]
): boolean {
  const normalizedTarget =
    resourceType === 'faculty'
      ? normalizeFacultyName(resourceName).toLowerCase()
      : normalizeRoomName(resourceName).toLowerCase();

  const matchesCurrentType =
    resourceType === 'faculty'
      ? currentAnalysis.resourceType === 'faculty'
      : currentAnalysis.resourceType === 'classroom' ||
        currentAnalysis.resourceType === 'laboratory';

  if (
    matchesCurrentType &&
    currentBlockedSlots.includes(slot) &&
    (resourceType === 'faculty'
      ? normalizeFacultyName(currentAnalysis.resource).toLowerCase()
      : normalizeRoomName(currentAnalysis.resource).toLowerCase()) ===
      normalizedTarget
  ) {
    return true;
  }

  for (const d of activeDisruptions) {
    const matchesType =
      resourceType === 'faculty'
        ? d.analysis.resourceType === 'faculty'
        : d.analysis.resourceType === 'classroom' ||
          d.analysis.resourceType === 'laboratory';
    if (!matchesType) continue;
    const dResource =
      resourceType === 'faculty'
        ? normalizeFacultyName(d.analysis.resource).toLowerCase()
        : normalizeRoomName(d.analysis.resource).toLowerCase();
    if (dResource === normalizedTarget && d.unavailableSlots.includes(slot)) {
      return true;
    }
  }

  return false;
}

/**
 * Determines whether a faculty member is eligible for a given entry and slot,
 * using ONLY declared resource availability or the faculty member's own released original slot.
 */
function isFacultyEligibleForSlot(
  facultyName: string,
  slot: TimeSlotId,
  entry: TimetableEntry,
  activeDisruptions: ActiveDisruption[],
  currentAnalysis: DisruptionAnalysis,
  currentBlockedSlots: TimeSlotId[]
): boolean {
  const meta = getFacultyMeta(facultyName);
  if (!meta) return false;

  if (
    isResourceBlocked(
      'faculty',
      meta.name,
      slot,
      activeDisruptions,
      currentAnalysis,
      currentBlockedSlots
    )
  ) {
    return false;
  }

  // Explicitly declared free slot
  if (meta.declaredFreeSlots.includes(slot)) {
    return true;
  }

  // Or keeping the faculty member who is already assigned to this entry in this slot
  if (
    entry.faculty.toLowerCase() === meta.name.toLowerCase() &&
    entry.slot === slot
  ) {
    return true;
  }

  // Or keeping the entry's original faculty in its original slot
  if (
    entry.original.faculty.toLowerCase() === meta.name.toLowerCase() &&
    entry.original.slot === slot
  ) {
    return true;
  }

  return false;
}

/**
 * Determines whether a room/lab is eligible for a given entry and slot,
 * enforcing lab-only assignment for lab classes and strictly using declared availability
 * or the entry's own retained room/slot.
 */
function isRoomEligibleForSlot(
  roomId: string,
  slot: TimeSlotId,
  entry: TimetableEntry,
  activeDisruptions: ActiveDisruption[],
  currentAnalysis: DisruptionAnalysis,
  currentBlockedSlots: TimeSlotId[]
): boolean {
  if (!isRoomTypeCompatible(entry.isLab, roomId)) return false;

  const meta = getRoomMeta(roomId);
  if (!meta) return false;

  if (
    isResourceBlocked(
      'room',
      meta.id,
      slot,
      activeDisruptions,
      currentAnalysis,
      currentBlockedSlots
    )
  ) {
    return false;
  }

  // Explicitly declared free slot
  if (meta.declaredFreeSlots.includes(slot)) {
    return true;
  }

  // Retaining this entry's currently assigned room in its current slot
  if (
    normalizeRoomName(entry.room).toLowerCase() === meta.id.toLowerCase() &&
    entry.slot === slot
  ) {
    return true;
  }

  // Retaining this entry's original room in its original slot
  if (
    normalizeRoomName(entry.original.room).toLowerCase() ===
      meta.id.toLowerCase() &&
    entry.original.slot === slot
  ) {
    return true;
  }

  return false;
}

/**
 * Identifies timetable entries impacted by a disruption analysis.
 */
export function findAffectedEntries(
  timetable: TimetableEntry[],
  analysis: DisruptionAnalysis
): { affected: TimetableEntry[]; blockedSlots: TimeSlotId[] } {
  const blockedSlots = formatHourRangeToSlots(
    analysis.unavailableFrom,
    analysis.unavailableUntil
  );

  const normalizedResource =
    analysis.resourceType === 'faculty'
      ? normalizeFacultyName(analysis.resource).toLowerCase()
      : normalizeRoomName(analysis.resource).toLowerCase();

  const affected = timetable.filter((entry) => {
    if (!blockedSlots.includes(entry.slot)) return false;

    if (analysis.resourceType === 'faculty') {
      return normalizeFacultyName(entry.faculty).toLowerCase() === normalizedResource;
    }

    return normalizeRoomName(entry.room).toLowerCase() === normalizedResource;
  });

  return { affected, blockedSlots };
}

function buildReason(
  entry: TimetableEntry,
  slot: TimeSlotId,
  faculty: string,
  room: string,
  analysis: DisruptionAnalysis
): string {
  const roomLabel = formatRoomLabel(room);
  const slotLabel = formatSlotLabel(slot);
  const facultyChanged = entry.faculty.toLowerCase() !== faculty.toLowerCase();
  const roomChanged =
    normalizeRoomName(entry.room).toLowerCase() !==
    normalizeRoomName(room).toLowerCase();
  const timeChanged = entry.slot !== slot;

  if (!timeChanged && facultyChanged && !roomChanged) {
    return `${faculty} is available during this period, and ${roomLabel} is available for the affected class.`;
  }

  if (timeChanged && !facultyChanged && roomChanged) {
    return `${roomLabel} and ${faculty} are both available during ${slotLabel}, and ${entry.className} has no other scheduled class in that period.`;
  }

  if (!timeChanged && !facultyChanged && roomChanged) {
    return `${roomLabel} is available during ${slotLabel}, while retaining ${faculty} and the original ${slotLabel} slot.`;
  }

  if (timeChanged && facultyChanged && roomChanged) {
    return `${analysis.resource} is unavailable in ${formatSlotLabel(
      entry.slot
    )}. Moved to ${slotLabel} where ${roomLabel}, ${faculty}, and ${entry.className} are all free with zero clashes.`;
  }

  if (timeChanged && !roomChanged && !facultyChanged) {
    return `Rescheduled to ${slotLabel} where ${faculty}, ${roomLabel}, and ${entry.className} are all available with zero clashes.`;
  }

  return `${faculty} and ${roomLabel} are both available during ${slotLabel} with no timetable conflicts.`;
}

/**
 * Main Timetable Resolution Engine.
 * Works strictly on the CURRENT updated timetable and respects all previously
 * active disruptions so earlier fixes are preserved unless directly invalidated.
 */
export function resolveDisruption(
  currentTimetable: TimetableEntry[],
  activeDisruptions: ActiveDisruption[],
  analysis: DisruptionAnalysis
): EngineResolutionResult {
  // Clone current state (never reset to initial timetable!)
  let workingTimetable: TimetableEntry[] = currentTimetable.map((entry) => ({
    ...entry,
    original: { ...entry.original },
    previous: entry.previous ? { ...entry.previous } : undefined,
  }));

  const { affected, blockedSlots } = findAffectedEntries(workingTimetable, analysis);

  if (affected.length === 0) {
    const validation = validateTimetable(workingTimetable);
    return {
      updatedTimetable: workingTimetable,
      changes: [],
      notices: [],
      validation,
      allResolved: true,
      anyResolved: false,
      summaryMessage: `No scheduled classes are affected by ${analysis.resource} being unavailable (${blockedSlots
        .map(formatSlotLabel)
        .join(', ')}).`,
    };
  }

  const changes: ResolutionChange[] = [];
  const notices: string[] = [];

  for (const affectedRef of affected) {
    const entryIndex = workingTimetable.findIndex((e) => e.id === affectedRef.id);
    if (entryIndex === -1) continue;
    const entry = workingTimetable[entryIndex];
    const oldAssignment = {
      slot: entry.slot,
      faculty: entry.faculty,
      room: entry.room,
    };

    const otherEntries = workingTimetable.filter((e) => e.id !== entry.id);

    // Count existing load per faculty for fair load-balancing (e.g., Deshmukh 0 vs Joshi 1)
    const facultyLoad = new Map<string, number>();
    for (const f of FACULTY_RESOURCES) facultyLoad.set(f.name, 0);
    for (const other of otherEntries) {
      facultyLoad.set(other.faculty, (facultyLoad.get(other.faculty) ?? 0) + 1);
    }

    const candidates: Candidate[] = [];

    for (const slotMeta of TIME_SLOTS) {
      const slot = slotMeta.id;

      for (const facultyMeta of FACULTY_RESOURCES) {
        if (
          !isFacultyEligibleForSlot(
            facultyMeta.name,
            slot,
            entry,
            activeDisruptions,
            analysis,
            blockedSlots
          )
        ) {
          continue;
        }

        for (const roomMeta of ROOM_RESOURCES) {
          if (
            !isRoomEligibleForSlot(
              roomMeta.id,
              slot,
              entry,
              activeDisruptions,
              analysis,
              blockedSlots
            )
          ) {
            continue;
          }

          // Skip exact same assignment (still affected by disruption)
          if (
            slot === entry.slot &&
            facultyMeta.name.toLowerCase() === entry.faculty.toLowerCase() &&
            normalizeRoomName(roomMeta.id).toLowerCase() ===
              normalizeRoomName(entry.room).toLowerCase()
          ) {
            continue;
          }

          // Build candidate timetable and validate with all 3 independent clash functions
          const candidateEntry: TimetableEntry = {
            ...entry,
            slot,
            faculty: facultyMeta.name,
            room: roomMeta.id,
          };
          const candidateTimetable = [...otherEntries, candidateEntry];
          const candidateValidation = validateTimetable(candidateTimetable);

          if (!candidateValidation.isValid) {
            continue;
          }

          // Scoring: prioritize minimal disruption + fair faculty load balance
          let score = 0;
          if (slot === entry.slot) score += 100; // Prefer keeping original time
          if (
            normalizeRoomName(roomMeta.id).toLowerCase() ===
            normalizeRoomName(entry.room).toLowerCase()
          ) {
            score += 60; // Prefer keeping original room
          }
          if (facultyMeta.name.toLowerCase() === entry.faculty.toLowerCase()) {
            score += 50; // Prefer keeping original faculty
          }

          // Load-balance: prefer faculty with fewer currently assigned classes
          const currentLoad = facultyLoad.get(facultyMeta.name) ?? 0;
          score += Math.max(0, 20 - currentLoad * 10);

          // Slightly prefer earlier available slots when rescheduling is required
          score -= (slotMeta.startHour - 10) * 2;

          candidates.push({
            slot,
            faculty: facultyMeta.name,
            room: roomMeta.id,
            score,
            reason: buildReason(entry, slot, facultyMeta.name, roomMeta.id, analysis),
          });
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];

    if (!best) {
      const unresolvedMsg = `No feasible solution found for ${entry.className}. No changes were applied to this class.`;
      workingTimetable[entryIndex] = {
        ...entry,
        status: 'unresolved',
        unresolvedReason: unresolvedMsg,
      };
      changes.push({
        entryId: entry.id,
        className: entry.className,
        subject: entry.subject,
        isLab: entry.isLab,
        outcome: 'unresolved',
        oldAssignment,
        reason: unresolvedMsg,
      });
      continue;
    }

    // Double-check candidate with independent validators before committing
    const proposedEntry: TimetableEntry = {
      ...entry,
      slot: best.slot,
      faculty: best.faculty,
      room: best.room,
      status: 'modified',
      previous: oldAssignment,
      lastChangeReason: best.reason,
      unresolvedReason: undefined,
    };

    const nextTimetable = [...workingTimetable];
    nextTimetable[entryIndex] = proposedEntry;
    const verification = validateTimetable(nextTimetable);

    if (!verification.isValid) {
      const unresolvedMsg = `No feasible solution found for ${entry.className}. No changes were applied to this class.`;
      workingTimetable[entryIndex] = {
        ...entry,
        status: 'unresolved',
        unresolvedReason: unresolvedMsg,
      };
      changes.push({
        entryId: entry.id,
        className: entry.className,
        subject: entry.subject,
        isLab: entry.isLab,
        outcome: 'unresolved',
        oldAssignment,
        reason: unresolvedMsg,
        validation: verification,
      });
      continue;
    }

    // Commit validated change
    workingTimetable = nextTimetable;

    const newAssignment = {
      slot: best.slot,
      faculty: best.faculty,
      room: best.room,
    };

    const noticeText = generateStudentNotice({
      className: entry.className,
      subject: entry.subject,
      isLab: entry.isLab,
      oldAssignment,
      newAssignment,
    });

    notices.push(noticeText);

    changes.push({
      entryId: entry.id,
      className: entry.className,
      subject: entry.subject,
      isLab: entry.isLab,
      outcome: 'resolved',
      oldAssignment,
      newAssignment,
      reason: best.reason,
      noticeText,
      validation: verification,
    });
  }

  const finalValidation = validateTimetable(workingTimetable);
  const resolvedCount = changes.filter((c) => c.outcome === 'resolved').length;
  const unresolvedCount = changes.filter((c) => c.outcome === 'unresolved').length;

  let summaryMessage = '';
  if (unresolvedCount === 0 && resolvedCount > 0) {
    summaryMessage = `Successfully resolved ${resolvedCount} affected ${
      resolvedCount === 1 ? 'class' : 'classes'
    } with zero timetable conflicts.`;
  } else if (resolvedCount > 0 && unresolvedCount > 0) {
    summaryMessage = `Resolved ${resolvedCount} ${
      resolvedCount === 1 ? 'class' : 'classes'
    }; ${unresolvedCount} could not be automatically rescheduled.`;
  } else {
    summaryMessage = changes
      .map((c) => c.reason)
      .join(' ');
  }

  return {
    updatedTimetable: workingTimetable,
    changes,
    notices,
    validation: finalValidation,
    allResolved: unresolvedCount === 0,
    anyResolved: resolvedCount > 0,
    summaryMessage,
  };
}
