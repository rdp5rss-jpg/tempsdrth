import { CheckCircle2 } from 'lucide-react';
import { UiTextConfig } from '../types/demo';

interface StepCompletedProps {
  config: UiTextConfig;
  submissionId?: string | null;
}

export function StepCompleted({ config, submissionId }: StepCompletedProps) {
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
    </div>
  );
}
