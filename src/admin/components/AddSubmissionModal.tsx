import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { CreateSubmissionInput, SubmissionStatus } from '../../types/admin';

interface AddSubmissionModalProps {
  open: boolean;
  saving: boolean;
  onClose: () => void;
  onCreate: (input: CreateSubmissionInput) => Promise<void>;
}

export function AddSubmissionModal({
  open,
  saving,
  onClose,
  onCreate,
}: AddSubmissionModalProps) {
  const [demoProfile, setDemoProfile] = useState('');
  const [profileName, setProfileName] = useState('');
  const [contact, setContact] = useState('');
  const [magaa, setMagaa] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('1996-05-14');
  const [points, setPoints] = useState('5000');
  const [expectedSalary, setExpectedSalary] = useState('75000');
  const [status, setStatus] = useState<SubmissionStatus>('completed');
  const [error, setError] = useState('');

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!demoProfile.trim() || !profileName.trim()) {
      setError('Demo Profile and Demo Profile Name are required.');
      return;
    }
    const parsedPoints = Number(points || 0);
    if (!Number.isFinite(parsedPoints) || parsedPoints < 0) {
      setError('Demo Points must be a valid non-negative number.');
      return;
    }
    const parsedSalary = Number(expectedSalary || 0);
    if (!Number.isFinite(parsedSalary) || parsedSalary < 0) {
      setError('Expected Salary must be a valid non-negative number.');
      return;
    }
    setError('');

    await onCreate({
      demoProfile,
      profileName,
      contact,
      magaa,
      dateOfBirth,
      points: parsedPoints,
      expectedSalary: parsedSalary,
      status,
    });

    setDemoProfile('');
    setProfileName('');
    setContact('');
    setMagaa('');
    setPoints('5000');
    setExpectedSalary('75000');
    setStatus('completed');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-demo-entry-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs"
        onClick={saving ? undefined : onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#EAE0D5] bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#F1E9E0] bg-[#FFFBF7] px-6 py-4">
          <h2 id="add-demo-entry-title" className="text-base font-semibold text-[#26211D]">
            Add Fictional Demo Entry
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#695F56] hover:bg-[#F4ECE3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-4">
          <div className="space-y-1">
            <label htmlFor="add-demo-profile" className="block text-xs font-semibold text-[#4D341E]">
              Demo Profile *
            </label>
            <input
              id="add-demo-profile"
              type="text"
              maxLength={120}
              value={demoProfile}
              onChange={(e) => setDemoProfile(e.target.value)}
              placeholder="e.g. Sunrise Member #108"
              className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] px-3.5 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="add-profile-name" className="block text-xs font-semibold text-[#4D341E]">
              Demo Profile Name *
            </label>
            <input
              id="add-profile-name"
              type="text"
              maxLength={120}
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              placeholder="e.g. Kiran Rai (Sample)"
              className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] px-3.5 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="add-contact" className="block text-xs font-semibold text-[#4D341E]">
              Demo Contact (optional)
            </label>
            <input
              id="add-contact"
              type="text"
              maxLength={120}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. 980-000-0108"
              className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] px-3.5 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="add-magaa" className="block text-xs font-semibold text-[#4D341E]">
              Magaa (optional)
            </label>
            <input
              id="add-magaa"
              type="text"
              maxLength={120}
              value={magaa}
              onChange={(e) => setMagaa(e.target.value)}
              placeholder="e.g. Sample Magaa"
              className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] px-3.5 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="add-dob" className="block text-xs font-semibold text-[#4D341E]">
                Date of Birth
              </label>
              <input
                id="add-dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] px-3 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="add-points" className="block text-xs font-semibold text-[#4D341E]">
                Demo Points
              </label>
              <input
                id="add-points"
                type="number"
                min="0"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] px-3 text-sm text-[#26211D] tabular-nums focus:border-[#F47920] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="add-salary" className="block text-xs font-semibold text-[#4D341E]">
              Expected Salary per Month
            </label>
            <input
              id="add-salary"
              type="number"
              min="0"
              value={expectedSalary}
              onChange={(e) => setExpectedSalary(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] px-3 text-sm text-[#26211D] tabular-nums focus:border-[#F47920] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="add-status" className="block text-xs font-semibold text-[#4D341E]">
              Submission Status
            </label>
            <select
              id="add-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
              className="w-full min-h-[44px] rounded-xl border border-[#E2D8CE] bg-white px-3 text-sm text-[#26211D] focus:border-[#F47920] focus:outline-none"
            >
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-[#E2D8CE] bg-white px-4 text-sm font-semibold text-[#4D341E]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] rounded-xl bg-[#F47920] px-5 text-sm font-semibold text-white hover:bg-[#E26710] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
