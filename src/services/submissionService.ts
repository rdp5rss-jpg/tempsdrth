import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DemoFormData } from '../types/demo';

export interface SubmissionResponse {
  submissionId: string;
}

export async function submitDemoExperience(data: DemoFormData): Promise<SubmissionResponse> {
  const cleanId = `SUB-${Date.now().toString(36).toUpperCase()}`;
  const profileName = data.profileName.trim() || 'Demo Member';
  const demoProfile = profileName;
  const contact = data.contact.trim();
  const dateOfBirth = data.dateOfBirth.trim();
  const rawPoints = Number(data.points || 0);
  const points = Number.isFinite(rawPoints)
    ? Math.max(0, Math.min(1000000000, Math.round(rawPoints)))
    : 0;
  const status = 'completed';

  // 1. Submit to server API (for immediate persistence and display in /admin dashboard)
  let serverSuccess = false;
  try {
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submissionId: cleanId,
        demoProfile,
        profileName,
        contact,
        dateOfBirth,
        points,
        status,
      }),
    });
    if (res.ok) {
      serverSuccess = true;
    }
  } catch (err) {
    console.warn('Backend server submission notice:', err);
  }

  // 2. Also write to Firestore collection demo_submissions
  const firestorePath = `demo_submissions/${cleanId}`;
  try {
    await setDoc(doc(db, 'demo_submissions', cleanId), {
      submissionId: cleanId,
      demoProfile,
      profileName,
      contact,
      dateOfBirth,
      points,
      status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (firestoreErr) {
    // If server write succeeded, log warning; if both failed, raise error
    console.warn('Firestore write notice:', firestoreErr);
    if (!serverSuccess) {
      handleFirestoreError(firestoreErr, OperationType.CREATE, firestorePath);
    }
  }

  return { submissionId: cleanId };
}
