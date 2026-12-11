import { createDemoSubmission } from '../admin/services/adminStorage';
import { DemoFormData } from '../types/demo';

export interface SubmissionResponse {
  submissionId: string;
}

export async function submitDemoExperience(data: DemoFormData): Promise<SubmissionResponse> {
  const profileName = data.profileName.trim() || 'Demo Member';
  const demoProfile = profileName;
  const contact = data.contact.trim();
  const dateOfBirth = data.dateOfBirth.trim();
  const rawPoints = Number(data.points || 0);
  const points = Number.isFinite(rawPoints)
    ? Math.max(0, Math.min(1000000000, Math.round(rawPoints)))
    : 0;

  const record = await createDemoSubmission({
    demoProfile,
    profileName,
    contact,
    dateOfBirth,
    points,
    status: 'completed',
  });

  return { submissionId: record.submissionId };
}
