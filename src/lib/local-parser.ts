import {
  FACULTY_RESOURCES,
  ROOM_RESOURCES,
  formatHourRangeToSlots,
  normalizeFacultyName,
  normalizeRoomName,
  parseHourValue,
} from '@/lib/initial-data';
import {
  DisruptionAnalysis,
  ResourceType,
  TimetableEntry,
} from '@/types/timetable';

export interface LocalParseResult {
  status: 'parsed' | 'clarification_needed';
  disruption?: DisruptionAnalysis;
  clarificationQuestion?: string;
}

const KNOWN_FACULTY = FACULTY_RESOURCES.map((f) => f.name);
const KNOWN_ROOMS = ROOM_RESOURCES.map((r) => r.id);

function detectAffectedClasses(
  timetable: TimetableEntry[],
  resource: string,
  resourceType: ResourceType,
  fromHour: string,
  untilHour: string
): string[] {
  const slots = formatHourRangeToSlots(fromHour, untilHour);
  const norm =
    resourceType === 'faculty'
      ? normalizeFacultyName(resource).toLowerCase()
      : normalizeRoomName(resource).toLowerCase();

  const matches = timetable.filter((entry) => {
    if (!slots.includes(entry.slot)) return false;
    if (resourceType === 'faculty') {
      return normalizeFacultyName(entry.faculty).toLowerCase() === norm;
    }
    return normalizeRoomName(entry.room).toLowerCase() === norm;
  });

  return Array.from(new Set(matches.map((m) => m.className)));
}

function extractTimeWindow(
  lower: string
): { from: string; until: string } | null {
  // Whole-day patterns
  if (
    /\b(today|all day|full day|whole day|entire day|for the day|rest of the day|out of service today|down today)\b/.test(
      lower
    )
  ) {
    return { from: '10', until: '13' };
  }

  // Named day-part patterns mapped strictly to the 10–13 schedule window
  if (/\bmorning\b/.test(lower)) {
    return { from: '10', until: '12' };
  }

  if (/\bafternoon\b/.test(lower)) {
    return { from: '12', until: '13' };
  }

  // Explicit range: "from 11 to 1", "11-12", "11–1", "between 10 and 12"
  const rangeMatch = lower.match(
    /(?:from|between)?\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:to|until|till|-|–|—|and)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i
  );
  if (rangeMatch) {
    const start = parseHourValue(rangeMatch[1]);
    const end = parseHourValue(rangeMatch[2]);
    if (start !== null && end !== null && end > start) {
      const clampedStart = Math.max(10, start);
      const clampedEnd = Math.min(13, end);
      if (clampedEnd > clampedStart) {
        return { from: String(clampedStart), until: String(clampedEnd) };
      }
    }
  }

  // "after 11", "from 11 onwards", "starting 11", "11 onwards", "since 11"
  const afterMatch = lower.match(
    /(?:after|from|since|starting(?:\s+at)?)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)(?:\s*onwards?)?|(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*onwards?/i
  );
  if (afterMatch) {
    const token = afterMatch[1] || afterMatch[2];
    const start = parseHourValue(token);
    if (start !== null && start >= 10 && start < 13) {
      return { from: String(start), until: '13' };
    }
  }

  // "before 12", "until 12", "till 12", "up to 12"
  const beforeMatch = lower.match(
    /(?:before|until|till|up\s*to)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i
  );
  if (beforeMatch) {
    const end = parseHourValue(beforeMatch[1]);
    if (end !== null && end > 10 && end <= 13) {
      return { from: '10', until: String(end) };
    }
  }

  // Single-hour slot: "at 11", "during 11", "for 11 slot", "11 lecture"
  const atMatch = lower.match(
    /(?:at|during|for|in(?:\s+the)?)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)(?:\s*(?:slot|period|lecture|lab|hour))?/i
  );
  if (atMatch) {
    const start = parseHourValue(atMatch[1]);
    if (start !== null && start >= 10 && start < 13) {
      return { from: String(start), until: String(start + 1) };
    }
  }

  return null;
}

/**
 * Fully local, deterministic NLP parser for disruption messages.
 * Zero external API calls. Never guesses missing resource names or
 * ambiguous time windows.
 */
export function parseDisruptionLocal(
  message: string,
  currentTimetable: TimetableEntry[]
): LocalParseResult {
  const trimmed = message.trim();
  if (!trimmed) {
    return {
      status: 'clarification_needed',
      clarificationQuestion:
        'Please describe which faculty member, classroom, or laboratory is unavailable and for which time period.',
    };
  }

  const lower = trimmed.toLowerCase();

  // Match known faculty names (supports optional honorifics)
  let matchedFaculty: string | null = null;
  for (const name of KNOWN_FACULTY) {
    const pattern = new RegExp(`\\b${name.toLowerCase()}\\b`, 'i');
    if (pattern.test(lower)) {
      matchedFaculty = name;
      break;
    }
  }

  // Match known classrooms and laboratories
  let matchedRoom: string | null = null;
  let matchedRoomType: ResourceType | null = null;

  for (const roomId of KNOWN_ROOMS) {
    const normalized = roomId.toLowerCase();
    if (normalized.startsWith('lab')) {
      const num = normalized.replace('lab', '').trim();
      const pattern = new RegExp(`\\b(?:computer\\s+)?lab(?:oratory)?\\s*${num}\\b`, 'i');
      if (pattern.test(lower)) {
        matchedRoom = roomId;
        matchedRoomType = 'laboratory';
        break;
      }
    } else {
      const pattern = new RegExp(`\\b(?:room\\s*|class\\s*room\\s*)?${normalized}\\b`, 'i');
      if (pattern.test(lower)) {
        matchedRoom = roomId;
        matchedRoomType = 'classroom';
        break;
      }
    }
  }

  // Do not guess unknown or ambiguous resources
  if (!matchedFaculty && !matchedRoom) {
    return {
      status: 'clarification_needed',
      clarificationQuestion:
        'I could not identify a specific faculty member, classroom, or lab from your message. Please name one of the known resources (Patil, Joshi, Deshmukh, Kulkarni, Room 301–303, Lab 1, or Lab 2) and specify the unavailable time.',
    };
  }

  const resource = matchedFaculty ?? matchedRoom!;
  const resourceType: ResourceType = matchedFaculty
    ? 'faculty'
    : matchedRoomType!;

  const timeWindow = extractTimeWindow(lower);

  // Do not guess missing time periods
  if (!timeWindow) {
    return {
      status: 'clarification_needed',
      clarificationQuestion: `You mentioned ${resource}, but not the unavailable time period. Please specify the time window (for example: "after 11", "11–12", or "today").`,
    };
  }

  const affectedClasses = detectAffectedClasses(
    currentTimetable,
    resource,
    resourceType,
    timeWindow.from,
    timeWindow.until
  );

  return {
    status: 'parsed',
    disruption: {
      resource,
      resourceType,
      unavailableFrom: timeWindow.from,
      unavailableUntil: timeWindow.until,
      affectedClasses,
    },
  };
}
