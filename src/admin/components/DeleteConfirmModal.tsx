import { AlertTriangle, X } from 'lucide-react';
import { DemoSubmissionRecord } from '../../types/admin';

interface DeleteConfirmModalProps {
  submission: DemoSubmissionRecord | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteConfirmModal({
  submission,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!submission) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs"
        onClick={deleting ? undefined : onCancel}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#EAE0D5] bg-white p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="delete-confirm-title" className="text-base font-semibold text-[#26211D]">
                Delete Demo Submission
              </h2>
              <p className="text-xs text-[#695F56]">This action cannot be undone.</p>
            </div>
          </div>

          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            aria-label="Cancel deletion"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#695F56] hover:bg-[#FAF6F1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm text-[#4D341E] leading-relaxed">
          Remove submission{' '}
          <span className="font-mono-code font-semibold text-[#26211D]">
            {submission.submissionId}
          </span>{' '}
          for <span className="font-semibold text-[#26211D]">{submission.profileName}</span>?
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="min-h-[42px] rounded-xl border border-[#E2D8CE] bg-white px-4 py-2 text-sm font-semibold text-[#4D341E] hover:bg-[#FAF6F1] disabled:opacity-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void onConfirm()}
            className="min-h-[42px] rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {deleting ? 'Deleting...' : 'Delete Submission'}
          </button>
        </div>
      </div>
    </div>
  );
}
