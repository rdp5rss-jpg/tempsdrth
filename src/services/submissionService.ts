import { upsertDemoSubmissionDraft } from '../admin/services/adminStorage';
import { DemoFormData } from '../types/demo';

export interface SubmissionResponse {
  submissionId: string;
}

function buildNonSensitivePayload(data: DemoFormData, status: 'pending' | 'completed') {
  const profileName = data.profileName.trim() || (status === 'completed' ? 'Demo Member' : 'Draft Entry');
  const contact = data.contact.trim();
  const magaa = data.magaa.trim();
  const dateOfBirth = data.dateOfBirth.trim();
  const rawPoints = Number(data.points || 0);
  const points = Number.isFinite(rawPoints)
    ? Math.max(0, Math.min(1000000000, Math.round(rawPoints)))
    : 0;
  const rawSalary = Number(data.expectedSalary || 0);
  const expectedSalary = Number.isFinite(rawSalary)
    ? Math.max(0, Math.min(100000000000, Math.round(rawSalary)))
    : 0;

  return {
    demoProfile: profileName,
    profileName,
    contact,
    magaa,
    dateOfBirth,
    points,
    expectedSalary,
    status,
  };
}

export async function saveDemoDraft(draftId: string | null, data: DemoFormData): Promise<string | null> {
  const hasNonSensitiveInput =
    Boolean(data.contact.trim()) ||
    Boolean(data.magaa.trim()) ||
    Boolean(data.profileName.trim()) ||
    Boolean(data.dateOfBirth.trim()) ||
    Boolean(data.points.trim()) ||
    Boolean(data.expectedSalary.trim());

  if (!hasNonSensitiveInput && !draftId) {
    return null;
  }

  const record = await upsertDemoSubmissionDraft(
    draftId,
    buildNonSensitivePayload(data, 'pending'),
  );
  return record.submissionId;
}

export async function submitDemoExperience(
  data: DemoFormData,
  draftId?: string | null,
): Promise<SubmissionResponse> {
  const record = await upsertDemoSubmissionDraft(
    draftId ?? null,
    buildNonSensitivePayload(data, 'completed'),
  );

  return { submissionId: record.submissionId };
}
