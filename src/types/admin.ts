export type SubmissionStatus = 'completed' | 'pending';
export type AdminAuthMode = 'env' | 'claimed' | 'unclaimed';

export interface AdminUserSession {
  email: string;
  authMode: Exclude<AdminAuthMode, 'unclaimed'>;
  token: string;
}

export interface DemoSubmissionRecord {
  id: string;
  submissionId: string;
  demoProfile: string;
  profileName: string;
  contact: string;
  dateOfBirth: string;
  points: number;
  status: SubmissionStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface CreateSubmissionInput {
  demoProfile: string;
  profileName: string;
  contact: string;
  dateOfBirth: string;
  points: number;
  status: SubmissionStatus;
}

export type SortField = 'createdAt' | 'profileName' | 'submissionId' | 'status';
export type SortDirection = 'asc' | 'desc';
export type DateFilterPreset = 'all' | 'today' | 'last7days' | 'custom';
