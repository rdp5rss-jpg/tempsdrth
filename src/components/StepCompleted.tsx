import { CheckCircle2, RotateCcw } from 'lucide-react';
import { UiTextConfig } from '../types/demo';

interface StepCompletedProps {
  config: UiTextConfig;
  onReset: () => void;
  submissionId?: string | null;
}

export function StepCompleted({ config, onReset, submissionId }: StepCompletedProps) {
  return (
    <div className="py-4 space-y-6 text-center">
      <div className="space-y-3">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F47920]/12 text-[#A8550C]">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </div>

        <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#9E5210]">
          {config.stepContent.completed.kicker}
        </p>

        <h1 className="font-serif-brand text-[30px] sm:text-[34px] font-medium tracking-tight text-[#26211D] text-balance">
          {config.stepContent.completed.heading}
        </h1>

        <p className="mx-auto max-w-[32ch] text-[15px] leading-relaxed text-[#695F56]">
          {config.stepContent.completed.description}
        </p>

        {submissionId && (
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DCD0] bg-[#FFF8F1] px-3 py-1.5 text-xs text-[#7A4B1A]">
              <span className="font-medium text-[#695F56]">Submission ID:</span>
              <span className="font-mono-code font-bold text-[#26211D]">{submissionId}</span>
            </span>
          </div>
        )}
      </div>

      <p className="mx-auto max-w-[34ch] text-xs leading-relaxed text-[#7A6E63]">
        {config.stepContent.completed.localNotice}
      </p>

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#F47920] px-7 py-3 text-[15px] font-semibold text-white shadow-sm shadow-[#F47920]/25 hover:bg-[#E26710] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47920] focus-visible:ring-offset-2"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{config.stepContent.completed.resetButton}</span>
        </button>
      </div>
    </div>
  );
}
