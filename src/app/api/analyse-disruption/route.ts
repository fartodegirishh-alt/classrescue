import { NextRequest, NextResponse } from 'next/server';
import { parseDisruptionLocal } from '@/lib/local-parser';
import { AnalysisApiResponse, TimetableEntry } from '@/types/timetable';

export const dynamic = 'force-dynamic';

const MAX_MESSAGE_LENGTH = 500;
const VALID_SLOTS = new Set(['10-11', '11-12', '12-13']);

interface AnalyseRequestBody {
  message?: unknown;
  currentTimetable?: unknown;
}

function isValidTimetableEntry(value: unknown): value is TimetableEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.slot === 'string' &&
    VALID_SLOTS.has(entry.slot) &&
    typeof entry.className === 'string' &&
    typeof entry.subject === 'string' &&
    typeof entry.faculty === 'string' &&
    typeof entry.room === 'string' &&
    typeof entry.isLab === 'boolean'
  );
}

/**
 * Local NLP disruption analysis endpoint.
 * Zero external APIs — runs 100% inside the container.
 */
export async function POST(request: NextRequest) {
  let body: AnalyseRequestBody;
  try {
    body = (await request.json()) as AnalyseRequestBody;
  } catch {
    return NextResponse.json<AnalysisApiResponse>(
      {
        status: 'error',
        source: 'local',
        error: 'Invalid JSON request body. Please submit a valid JSON payload.',
      },
      { status: 400 }
    );
  }

  if (typeof body.message !== 'string') {
    return NextResponse.json<AnalysisApiResponse>(
      {
        status: 'error',
        source: 'local',
        error: 'The "message" field must be a non-empty string.',
      },
      { status: 400 }
    );
  }

  const message = body.message.trim();
  if (!message) {
    return NextResponse.json<AnalysisApiResponse>({
      status: 'clarification_needed',
      source: 'local',
      engine: 'local-nlp',
      clarificationQuestion:
        'Please describe the disruption, for example: "Patil sir is on leave after 11" or "Lab 2 PCs are down today".',
    });
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json<AnalysisApiResponse>(
      {
        status: 'error',
        source: 'local',
        error: `Disruption message exceeds the ${MAX_MESSAGE_LENGTH}-character limit. Please keep it concise.`,
      },
      { status: 400 }
    );
  }

  if (
    body.currentTimetable !== undefined &&
    !Array.isArray(body.currentTimetable)
  ) {
    return NextResponse.json<AnalysisApiResponse>(
      {
        status: 'error',
        source: 'local',
        error: 'The "currentTimetable" field must be an array when provided.',
      },
      { status: 400 }
    );
  }

  const rawEntries = Array.isArray(body.currentTimetable)
    ? body.currentTimetable
    : [];
  const currentTimetable = rawEntries.filter(isValidTimetableEntry);

  if (rawEntries.length > 0 && currentTimetable.length !== rawEntries.length) {
    return NextResponse.json<AnalysisApiResponse>(
      {
        status: 'error',
        source: 'local',
        error:
          'One or more timetable entries in the request payload are malformed.',
      },
      { status: 400 }
    );
  }

  try {
    const result = parseDisruptionLocal(message, currentTimetable);

    if (result.status === 'clarification_needed') {
      return NextResponse.json<AnalysisApiResponse>({
        status: 'clarification_needed',
        source: 'local',
        engine: 'local-nlp',
        clarificationQuestion: result.clarificationQuestion,
      });
    }

    return NextResponse.json<AnalysisApiResponse>({
      status: 'parsed',
      source: 'local',
      engine: 'local-nlp',
      disruption: result.disruption,
    });
  } catch (err) {
    console.error('[ClassRescue] Local NLP parser error:', err);
    return NextResponse.json<AnalysisApiResponse>(
      {
        status: 'error',
        source: 'local',
        error: 'An unexpected error occurred while analysing the disruption.',
      },
      { status: 500 }
    );
  }
}
