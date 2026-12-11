import { ChevronRight } from 'lucide-react';
import type { FormEvent } from 'react';
import { DemoFormData, DemoFormErrors, UiTextConfig } from '../types/demo';
import { DemoDatePicker } from './DemoDatePicker';
import { FormField } from './FormField';

interface StepPersonalDetailsProps {
  data: DemoFormData;
  errors: DemoFormErrors;
  config: UiTextConfig;
  onChange: (field: keyof DemoFormData, value: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepPersonalDetails({
  data,
  errors,
  config,
  onChange,
  onBack,
  onNext,
}: StepPersonalDetailsProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onNext();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="text-center space-y-2 pb-1">
        <h1 className="font-serif-brand text-[28px] sm:text-[31px] font-medium tracking-tight text-[#26211D] text-balance">
          {config.stepContent.details.heading}
        </h1>
        <p className="mx-auto max-w-[34ch] text-[14.5px] leading-relaxed text-[#695F56]">
          {config.stepContent.details.description}
        </p>
      </div>

      <div className="space-y-4">
        <FormField
          id="demo-profile-name"
          name="profileName"
          type="text"
          autoComplete="off"
          label={config.fieldLabels.profileName}
          placeholder={config.fields.profileName}
          value={data.profileName}
          error={errors.profileName}
          onChange={(e) => onChange('profileName', e.target.value)}
        />

        <DemoDatePicker
          id="demo-dob"
          label={config.fieldLabels.dateOfBirth}
          value={data.dateOfBirth}
          placeholder={config.fields.dateOfBirth}
          error={errors.dateOfBirth}
          config={config}
          onChange={(val) => onChange('dateOfBirth', val)}
        />

        <FormField
          id="demo-points"
          name="points"
          type="number"
          inputMode="numeric"
          min="0"
          autoComplete="off"
          label={config.fieldLabels.points}
          placeholder={config.fields.points}
          value={data.points}
          error={errors.points}
          className="tabular-nums"
          onChange={(e) => onChange('points', e.target.value)}
        />
      </div>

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
          className="inline-flex min-h-[48px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-[#F47920] px-7 py-3 text-[15px] font-semibold text-white shadow-sm shadow-[#F47920]/25 hover:bg-[#E26710] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47920] focus-visible:ring-offset-2"
        >
          <span>{config.buttons.continue}</span>
          <ChevronRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
