import { CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react';
import { DemoSubmissionRecord, SubmissionStatus } from '../../types/admin';
import { formatSubmissionDateTime } from '../utils/csvExport';

interface SubmissionDetailsModalProps {
  submission: DemoSubmissionRecord | null;
  onClose: () => void;
  onToggleStatus: (submission: DemoSubmissionRecord, nextStatus: SubmissionStatus) => Promise<void>;
  updatingId: string | null;
}

export function SubmissionDetailsModal({
  submission,
  onClose,
  onToggleStatus,
  updatingId,
}: SubmissionDetailsModalProps) {
  if (!submission) return null;

  const isCompleted = submission.status === 'completed';
  const nextStatus: SubmissionStatus = isCompleted ? 'pending' : 'completed';
  const isUpdating = updatingId === submission.submissionId;

  const detailRows = [
    { label: 'Submission ID', value: submission.submissionId, mono: true },
    { label: 'Demo Profile', value: submission.demoProfile || '—' },
    { label: 'Demo Profile Name', value: submission.profileName || '—' },
    { label: 'Demo Contact', value: submission.contact || 'Not provided' },
    { label: 'Magaa', value: submission.magaa || 'Not provided' },
    { label: 'Expected Salary', value: submission.expectedSalary ? submission.expectedSalary.toLocaleString() : 'Not provided', mono: true },
    { label: 'Date of Birth', value: submission.dateOfBirth || 'Not provided', mono: true },
    { label: 'Demo Points', value: submission.points.toLocaleString(), mono: true },
    { label: 'Submission Date & Time', value: formatSubmissionDateTime(submission.createdAt) },
    { label: 'Last Updated', value: formatSubmissionDateTime(submission.updatedAt) },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submission-details-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#EAE0D5] bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-[#F1E9E0] px-6 py-4 bg-[#FFFBF7]">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A8550C]">
              Non-Sensitive Demo Details
            </p>
            <h2
              id="submission-details-title"
              className="text-lg font-semibold text-[#26211D] truncate"
            >
              {submission.profileName || submission.submissionId}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#695F56] hover:bg-[#F4ECE3] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFE6DC] bg-[#FAF6F1] px-4 py-3">
            <div className="flex items-center gap-2">
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
              ) : (
                <Clock className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
              )}
              <span className="text-xs font-semibold text-[#5C5249]">Status:</span>
              <span
                className={`text-xs font-bold uppercase tracking-wide ${
                  isCompleted ? 'text-[#15803D]' : 'text-[#B45309]'
                }`}
              >
                {submission.status}
              </span>
            </div>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => void onToggleStatus(submission, nextStatus)}
              className="min-h-[36px] rounded-lg border border-[#E2D8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#4D341E] hover:border-[#F47920] hover:text-[#C2570B] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isUpdating
                ? 'Updating...'
                : `Mark as ${nextStatus === 'completed' ? 'Completed' : 'Pending'}`}
            </button>
          </div>

          <dl className="divide-y divide-[#F2EAE2]">
            {detailRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 py-2.5 text-sm"
              >
                <dt className="text-[#695F56] shrink-0">{row.label}</dt>
                <dd
                  className={`text-right font-medium text-[#26211D] break-words ${
                    row.mono ? 'font-mono-code tabular-nums' : ''
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#FFF7ED] border border-[#F5DFC8] p-3.5 text-xs text-[#7C4A1E]">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#F47920]" aria-hidden="true" />
            <span>
              Security policy enforced: passwords, OTPs, access codes, and financial credentials are never stored or displayed.
            </span>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#F1E9E0] bg-[#FFFCF9] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-[#F47920] px-5 py-2 text-sm font-semibold text-white hover:bg-[#E26710] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
