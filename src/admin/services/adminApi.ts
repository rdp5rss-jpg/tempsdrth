import {
  AdminAuthMode,
  AdminUserSession,
  CreateSubmissionInput,
  DemoSubmissionRecord,
  SubmissionStatus,
} from '../../types/admin';

interface ApiSubmission {
  id: string;
  submissionId: string;
  demoProfile: string;
  profileName: string;
  contact: string;
  dateOfBirth: string;
  points: number;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function mapSubmission(item: ApiSubmission): DemoSubmissionRecord {
  return {
    id: item.id || item.submissionId,
    submissionId: item.submissionId,
    demoProfile: item.demoProfile || '',
    profileName: item.profileName || '',
    contact: item.contact || '',
    dateOfBirth: item.dateOfBirth || '',
    points: typeof item.points === 'number' ? item.points : 0,
    status: item.status === 'pending' ? 'pending' : 'completed',
    createdAt: parseDate(item.createdAt),
    updatedAt: parseDate(item.updatedAt),
  };
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchAdminAuthStatus(): Promise<{
  mode: AdminAuthMode;
  configured: boolean;
}> {
  const res = await fetch('/api/admin/auth/status');
  return parseJsonResponse<{ mode: AdminAuthMode; configured: boolean }>(res);
}

export async function claimAdminAccount(
  email: string,
  password: string,
): Promise<AdminUserSession> {
  const res = await fetch('/api/admin/auth/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonResponse<AdminUserSession>(res);
}

export async function loginAdminAccount(
  email: string,
  password: string,
): Promise<AdminUserSession> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonResponse<AdminUserSession>(res);
}

export async function fetchSubmissions(token: string): Promise<DemoSubmissionRecord[]> {
  const res = await fetch('/api/admin/submissions', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonResponse<{ submissions: ApiSubmission[] }>(res);
  return data.submissions.map(mapSubmission);
}

export async function createDemoSubmission(
  token: string,
  input: CreateSubmissionInput,
): Promise<DemoSubmissionRecord> {
  const res = await fetch('/api/admin/submissions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ submission: ApiSubmission }>(res);
  return mapSubmission(data.submission);
}

export async function seedSampleDemoSubmissions(
  token: string,
): Promise<DemoSubmissionRecord[]> {
  const res = await fetch('/api/admin/submissions/seed', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJsonResponse<{ submissions: ApiSubmission[] }>(res);
  return data.submissions.map(mapSubmission);
}

export async function updateSubmissionStatus(
  token: string,
  submissionId: string,
  status: SubmissionStatus,
): Promise<DemoSubmissionRecord> {
  const res = await fetch(`/api/admin/submissions/${encodeURIComponent(submissionId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonResponse<{ submission: ApiSubmission }>(res);
  return mapSubmission(data.submission);
}

export async function deleteDemoSubmission(
  token: string,
  submissionId: string,
): Promise<void> {
  const res = await fetch(`/api/admin/submissions/${encodeURIComponent(submissionId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJsonResponse<{ ok: boolean }>(res);
}

export async function updateAdminEmail(
  token: string,
  newEmail: string,
  currentPassword: string,
): Promise<{ email: string; token: string }> {
  const res = await fetch('/api/admin/security/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ newEmail, currentPassword }),
  });
  return parseJsonResponse<{ email: string; token: string }>(res);
}

export async function updateAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const res = await fetch('/api/admin/security/password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  await parseJsonResponse<{ ok: boolean }>(res);
}
