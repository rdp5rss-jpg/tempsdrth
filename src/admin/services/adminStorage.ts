import { CreateSubmissionInput, DemoSubmissionRecord, SubmissionStatus } from '../../types/admin';

const STORAGE_KEY = 'laxmi_sunrise_demo_submissions_v1';
const ADMIN_SESSION_KEY = 'laxmi_sunrise_demo_admin_session_v1';

function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getLocalSubmissions(): DemoSubmissionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      id: String(item.id || item.submissionId || ''),
      submissionId: String(item.submissionId || item.id || ''),
      demoProfile: String(item.demoProfile || ''),
      profileName: String(item.profileName || ''),
      contact: String(item.contact || ''),
      magaa: String(item.magaa || ''),
      dateOfBirth: String(item.dateOfBirth || ''),
      points: Number(item.points || 0),
      expectedSalary: Number(item.expectedSalary || 0),
      status: item.status === 'pending' ? 'pending' : 'completed',
      createdAt: parseDate(item.createdAt)?.toISOString() ?? null,
      updatedAt: parseDate(item.updatedAt)?.toISOString() ?? null,
    }));
  } catch {
    return [];
  }
}

export function saveLocalSubmissions(records: DemoSubmissionRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchSubmissions(): Promise<DemoSubmissionRecord[]> {
  try {
    const res = await fetch('/api/submissions');
    if (!res.ok) throw new Error('API fetch failed');
    const data = (await res.json()) as DemoSubmissionRecord[];
    saveLocalSubmissions(data);
    return data;
  } catch {
    return getLocalSubmissions();
  }
}

export async function upsertDemoSubmissionDraft(
  draftId: string | null,
  input: CreateSubmissionInput,
): Promise<DemoSubmissionRecord> {
  try {
    const res = await fetch('/api/submissions/upsert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draftId, ...input }),
    });
    if (!res.ok) throw new Error('API upsert failed');
    const saved = (await res.json()) as DemoSubmissionRecord;
    const existing = getLocalSubmissions();
    const idx = existing.findIndex((item) => item.submissionId === saved.submissionId);
    if (idx !== -1) {
      existing[idx] = saved;
    } else {
      existing.unshift(saved);
    }
    saveLocalSubmissions(existing);
    return saved;
  } catch {
    const existing = getLocalSubmissions();
    const nowIso = new Date().toISOString();
    const sanitizedProfileName = input.profileName.trim().slice(0, 120) || 'Draft Entry';
    const sanitizedDemoProfile = input.demoProfile.trim().slice(0, 120) || sanitizedProfileName;
    const sanitizedContact = input.contact.trim().slice(0, 120);
    const sanitizedMagaa = (input.magaa || '').trim().slice(0, 120);
    const sanitizedDob = input.dateOfBirth.trim().slice(0, 20);
    const sanitizedPoints = Math.max(0, Math.min(1000000000, Math.round(input.points)));
    const sanitizedSalary = Math.max(0, Math.min(100000000000, Math.round(input.expectedSalary)));

    if (draftId) {
      const idx = existing.findIndex((item) => item.submissionId === draftId);
      if (idx !== -1) {
        const updated: DemoSubmissionRecord = {
          ...existing[idx],
          demoProfile: sanitizedDemoProfile,
          profileName: sanitizedProfileName,
          contact: sanitizedContact,
          magaa: sanitizedMagaa,
          dateOfBirth: sanitizedDob,
          points: sanitizedPoints,
          expectedSalary: sanitizedSalary,
          status: input.status,
          updatedAt: nowIso,
        };
        const next = [...existing];
        next[idx] = updated;
        saveLocalSubmissions(next);
        return updated;
      }
    }

    const cleanId = draftId || `SUB-${Date.now().toString(36).toUpperCase()}`;
    const newRecord: DemoSubmissionRecord = {
      id: cleanId,
      submissionId: cleanId,
      demoProfile: sanitizedDemoProfile,
      profileName: sanitizedProfileName,
      contact: sanitizedContact,
      magaa: sanitizedMagaa,
      dateOfBirth: sanitizedDob,
      points: sanitizedPoints,
      expectedSalary: sanitizedSalary,
      status: input.status,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    saveLocalSubmissions([newRecord, ...existing]);
    return newRecord;
  }
}

export async function createDemoSubmission(input: CreateSubmissionInput): Promise<DemoSubmissionRecord> {
  return upsertDemoSubmissionDraft(null, input);
}

export async function seedSampleDemoSubmissions(): Promise<DemoSubmissionRecord[]> {
  const sampleEntries: CreateSubmissionInput[] = [
    {
      demoProfile: 'Sunrise Member #101',
      profileName: 'Aarav Thapa (Sample)',
      contact: '980-000-0101',
      magaa: 'Sample Magaa A',
      dateOfBirth: '1995-04-12',
      points: 14200,
      expectedSalary: 75000,
      status: 'completed',
    },
    {
      demoProfile: 'Sunrise Member #102',
      profileName: 'Prativa Shrestha (Sample)',
      contact: 'prativa.demo@example.com',
      magaa: 'Sample Magaa B',
      dateOfBirth: '1998-08-23',
      points: 8650,
      expectedSalary: 95000,
      status: 'completed',
    },
    {
      demoProfile: 'Sunrise Member #103',
      profileName: 'Bikash Gurung (Sample)',
      contact: '980-000-0103',
      magaa: 'Sample Magaa C',
      dateOfBirth: '1992-11-05',
      points: 3400,
      expectedSalary: 60000,
      status: 'pending',
    },
  ];

  for (const entry of sampleEntries) {
    await createDemoSubmission(entry);
  }
  return fetchSubmissions();
}

export async function updateSubmissionStatus(
  submissionId: string,
  status: SubmissionStatus,
): Promise<DemoSubmissionRecord> {
  try {
    const res = await fetch(`/api/submissions/${submissionId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('API update failed');
    const updated = (await res.json()) as DemoSubmissionRecord;
    const list = getLocalSubmissions();
    const idx = list.findIndex((item) => item.submissionId === submissionId);
    if (idx !== -1) {
      list[idx] = updated;
      saveLocalSubmissions(list);
    }
    return updated;
  } catch {
    const list = getLocalSubmissions();
    const idx = list.findIndex((item) => item.submissionId === submissionId);
    if (idx === -1) {
      throw new Error('Submission not found.');
    }
    const updated: DemoSubmissionRecord = {
      ...list[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    list[idx] = updated;
    saveLocalSubmissions(list);
    return updated;
  }
}

export async function deleteDemoSubmission(submissionId: string): Promise<void> {
  try {
    await fetch(`/api/submissions/${submissionId}`, { method: 'DELETE' });
    const list = getLocalSubmissions();
    const filtered = list.filter((item) => item.submissionId !== submissionId);
    saveLocalSubmissions(filtered);
  } catch {
    const list = getLocalSubmissions();
    const filtered = list.filter((item) => item.submissionId !== submissionId);
    saveLocalSubmissions(filtered);
  }
}

export function getAdminSession(): string | null {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function setAdminSession(email: string): void {
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, email);
  } catch {
    // Ignore
  }
}

export function clearAdminSession(): void {
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore
  }
}
