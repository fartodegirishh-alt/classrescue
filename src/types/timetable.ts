export type TimeSlotId = '10-11' | '11-12' | '12-13';

export type ResourceType = 'faculty' | 'classroom' | 'laboratory';

export type EntryStatus = 'normal' | 'modified' | 'unresolved';

export type UserRole = 'admin' | 'faculty' | 'teacher';

export type NavSection =
  | 'dashboard'
  | 'timetable'
  | 'spaces'
  | 'leaves'
  | 'disruption'
  | 'history'
  | 'settings';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  roleLabel: string;
  department: string;
  facultyKey?: string; // Matches FACULTY_RESOURCES.name for faculty/teacher profiles
  initials: string;
}

export type LeaveTimeOption = 'full-day' | 'after-11' | '10-11' | '11-12' | '12-13';

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeavePreviewClass {
  entryId: string;
  className: string;
  subject: string;
  originalSlot: TimeSlotId;
  originalRoom: string;
  originalFaculty: string;
  canSubstitute: boolean;
  proposedFaculty?: string;
  proposedRoom?: string;
  proposedSlot?: TimeSlotId;
  selectionReason: string;
}

export interface LeaveRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterRole: UserRole;
  facultyKey: string;
  date: string; // e.g. "2026-12-22"
  dateLabel: string; // e.g. "22 December 2026"
  timeOption: LeaveTimeOption;
  unavailableFrom: string;
  unavailableUntil: string;
  reason: string;
  submittedAt: string;
  status: LeaveStatus;
  isCrucialDay: boolean;
  crucialReason?: string;
  affectedClassesPreview: LeavePreviewClass[];
  reviewedBy?: string;
  reviewedAt?: string;
  adminNote?: string;
  appliedChangesSummary?: string[];
}

export interface AppNotification {
  id: string;
  targetRole: 'admin' | 'user';
  targetUserId?: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  linkedSection?: NavSection;
}

export interface TimeSlotMeta {
  id: TimeSlotId;
  label: string;       // e.g. "10–11"
  displayRange: string; // e.g. "10:00 AM–11:00 AM"
  startHour: number;   // 10, 11, 12
  endHour: number;     // 11, 12, 13
}

export interface FacultyResource {
  name: string;
  title: string;
  declaredFreeSlots: TimeSlotId[];
}

export interface RoomResource {
  id: string;
  label: string; // e.g. "Room 301", "Lab 2"
  type: 'classroom' | 'laboratory';
  declaredFreeSlots: TimeSlotId[];
}

export interface EntrySnapshot {
  slot: TimeSlotId;
  faculty: string;
  room: string;
}

export interface TimetableEntry {
  id: string;
  slot: TimeSlotId;
  className: string; // e.g. "SY-A", "SY-B"
  subject: string;   // e.g. "DSA", "DBMS Lab", "Maths"
  faculty: string;   // e.g. "Patil", "Kulkarni", "Joshi", "Deshmukh"
  room: string;      // e.g. "301", "302", "303", "Lab 1", "Lab 2"
  isLab: boolean;
  status: EntryStatus;
  original: EntrySnapshot; // Immutable baseline from start of day
  previous?: EntrySnapshot; // Snapshot immediately before latest change
  lastChangeReason?: string;
  unresolvedReason?: string;
}

export interface ClashIssue {
  type: 'faculty' | 'class' | 'room';
  slot: TimeSlotId;
  resource: string;
  entryIds: string[];
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  facultyClashes: ClashIssue[];
  classClashes: ClashIssue[];
  roomClashes: ClashIssue[];
  totalClashes: number;
}

export interface DisruptionAnalysis {
  resource: string;
  resourceType: ResourceType;
  unavailableFrom: string;  // "10" | "11" | "12"
  unavailableUntil: string; // "11" | "12" | "13"
  affectedClasses: string[];
}

export interface ActiveDisruption {
  id: string;
  message: string;
  analysis: DisruptionAnalysis;
  unavailableSlots: TimeSlotId[];
  source: 'local';
  timestamp: string;
  resolvedCount: number;
  unresolvedCount: number;
}

export interface AnalysisApiResponse {
  status: 'parsed' | 'clarification_needed' | 'error';
  source: 'local';
  engine?: string;
  disruption?: DisruptionAnalysis;
  clarificationQuestion?: string;
  error?: string;
}

export interface ResolutionChange {
  entryId: string;
  className: string;
  subject: string;
  isLab: boolean;
  outcome: 'resolved' | 'unresolved';
  oldAssignment: EntrySnapshot;
  newAssignment?: EntrySnapshot;
  reason: string;
  noticeText?: string;
  validation?: ValidationResult;
}

export interface ResolutionHistoryItem {
  id: string;
  disruptionId: string;
  disruptionMessage: string;
  affectedClass: string;
  subject: string;
  outcome: 'resolved' | 'unresolved';
  oldAssignment: EntrySnapshot;
  newAssignment?: EntrySnapshot;
  reason: string;
  resolvedAt: string;
  source: 'local';
  noticeText?: string;
}

export interface EngineResolutionResult {
  updatedTimetable: TimetableEntry[];
  changes: ResolutionChange[];
  notices: string[];
  validation: ValidationResult;
  allResolved: boolean;
  anyResolved: boolean;
  summaryMessage: string;
}
