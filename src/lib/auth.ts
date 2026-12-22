import { UserAccount } from '@/types/timetable';

/**
 * Local demo user directory for ClassRescue.
 * Supports three distinct role types: Admin, Faculty, and Teacher.
 * Note: Stored strictly client-side for this no-database prototype.
 */
export const USER_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr-admin-girish',
    name: 'Girish',
    email: 'admin@classrescue.edu',
    password: 'admin123',
    role: 'admin',
    roleLabel: 'Administrator',
    department: 'Computer Engineering',
    initials: 'GR',
  },
  {
    id: 'usr-faculty-kulkarni',
    name: 'Kulkarni Sir',
    email: 'kulkarni@classrescue.edu',
    password: 'faculty123',
    role: 'faculty',
    roleLabel: 'Senior Faculty',
    department: 'Computer Engineering',
    facultyKey: 'Kulkarni',
    initials: 'KL',
  },
  {
    id: 'usr-faculty-joshi',
    name: 'Joshi Sir',
    email: 'joshi@classrescue.edu',
    password: 'faculty123',
    role: 'faculty',
    roleLabel: 'Faculty',
    department: 'Computer Engineering',
    facultyKey: 'Joshi',
    initials: 'JS',
  },
  {
    id: 'usr-teacher-patil',
    name: 'Patil Sir',
    email: 'patil@classrescue.edu',
    password: 'teacher123',
    role: 'teacher',
    roleLabel: 'Teacher',
    department: 'Computer Engineering',
    facultyKey: 'Patil',
    initials: 'PT',
  },
  {
    id: 'usr-teacher-deshmukh',
    name: 'Deshmukh Sir',
    email: 'deshmukh@classrescue.edu',
    password: 'teacher123',
    role: 'teacher',
    roleLabel: 'Teacher',
    department: 'Computer Engineering',
    facultyKey: 'Deshmukh',
    initials: 'DM',
  },
];

export function authenticateUser(
  identifier: string,
  password: string
): UserAccount | null {
  const normalizedId = identifier.trim().toLowerCase();
  if (!normalizedId || !password) return null;

  return (
    USER_ACCOUNTS.find(
      (account) =>
        (account.email.toLowerCase() === normalizedId ||
          account.name.toLowerCase() === normalizedId ||
          account.facultyKey?.toLowerCase() === normalizedId) &&
        account.password === password
    ) ?? null
  );
}

export function getAdminAccount(): UserAccount {
  return USER_ACCOUNTS[0];
}
