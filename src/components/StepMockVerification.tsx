import type { FormEvent } from 'react';
import { DemoFormData, DemoFormErrors, UiTextConfig } from '../types/demo';
import { FormField } from './FormField';

interface StepMockVerificationProps {
  data: DemoFormData;
  errors: DemoFormErrors;
  config: UiTextConfig;
  onChange: (field: keyof DemoFormData, value: string) => void;
  onBack: () => void;
  onSubmit: () => void;
  submitting?: boolean;
}

export function StepMockVerification({
  data,
  errors,
  config,
  onChange,
  onBack,
  onSubmit,
  submitting = false,
}: StepMockVerificationProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!submitting) {
      onSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="text-center space-y-2 pb-1">
        <h1 className="font-serif-brand text-[28px] sm:text-[31px] font-medium tracking-tight text-[#26211D] text-balance">
          {config.stepContent.verification.heading}
        </h1>
        <p className="mx-auto max-w-[33ch] text-[14.5px] leading-relaxed text-[#695F56]">
          {config.stepContent.verification.description}
        </p>
      </div>

      <FormField
        id="demo-expected-salary"
        name="expectedSalary"
        type="number"
        inputMode="decimal"
        min="0"
        autoComplete="off"
        label={config.fieldLabels.expectedSalary}
        placeholder={config.fields.expectedSalary}
        value={data.expectedSalary}
        error={errors.expectedSalary}
        className="tabular-nums"
        onChange={(e) => onChange('expectedSalary', e.target.value)}
      />

      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#ECEAE6] px-6 py-3 text-[15px] font-semibold text-[#3C3732] hover:bg-[#E1DDD7] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8550C] focus-visible:ring-offset-2"
        >
          {config.buttons.back}
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center rounded-xl bg-[#A8550C] px-8 py-3 text-[15px] font-semibold text-white shadow-sm shadow-[#A8550C]/20 hover:bg-[#8F4609] active:scale-[0.98] disabled:opacity-50 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8550C] focus-visible:ring-offset-2"
        >
          {submitting ? 'Submitting...' : config.buttons.submit}
        </button>
      </div>
    </form>
  );
}
