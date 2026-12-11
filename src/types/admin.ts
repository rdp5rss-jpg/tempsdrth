export type SubmissionStatus = 'completed' | 'pending';

export interface DemoSubmissionRecord {
  id: string;
  submissionId: string;
  demoProfile: string;
  profileName: string;
  contact: string;
  magaa: string;
  dateOfBirth: string;
  points: number;
  expectedSalary: number;
  status: SubmissionStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateSubmissionInput {
  demoProfile: string;
  profileName: string;
  contact: string;
  magaa: string;
  dateOfBirth: string;
  points: number;
  expectedSalary: number;
  status: SubmissionStatus;
}

export type SortField = 'createdAt' | 'profileName' | 'submissionId' | 'status';
export type SortDirection = 'asc' | 'desc';
export type DateFilterPreset = 'all' | 'today' | 'last7days' | 'custom';
