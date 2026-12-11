import { ChevronRight } from 'lucide-react';
import type { FormEvent } from 'react';
import { DemoFormData, DemoFormErrors, UiTextConfig } from '../types/demo';
import { FormField } from './FormField';

interface StepAccountAccessProps {
  data: DemoFormData;
  errors: DemoFormErrors;
  config: UiTextConfig;
  onChange: (field: keyof DemoFormData, value: string) => void;
  onNext: () => void;
}

export function StepAccountAccess({
  data,
  errors,
  config,
  onChange,
  onNext,
}: StepAccountAccessProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onNext();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="text-center space-y-2 pb-1">
        <h1 className="font-serif-brand text-[28px] sm:text-[31px] font-medium tracking-tight text-[#26211D] text-balance">
          {config.stepContent.account.heading}
        </h1>
        <p className="mx-auto max-w-[32ch] text-[14.5px] leading-relaxed text-[#695F56]">
          {config.stepContent.account.description}
        </p>
      </div>

      <div className="space-y-4">
        <FormField
          id="demo-contact"
          name="contact"
          type="text"
          autoComplete="off"
          label={config.fieldLabels.contact}
          placeholder={config.fields.contact}
          value={data.contact}
          error={errors.contact}
          onChange={(e) => onChange('contact', e.target.value)}
        />

        <FormField
          id="demo-access-code"
          name="accessCode"
          type="text"
          autoComplete="off"
          label={config.fieldLabels.accessCode}
          placeholder={config.fields.accessCode}
          value={data.accessCode}
          error={errors.accessCode}
          onChange={(e) => onChange('accessCode', e.target.value)}
        />
      </div>

      <div className="flex items-center justify-end pt-2">
        <button
          type="submit"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#F47920] px-7 py-3 text-[15px] font-semibold text-white shadow-sm shadow-[#F47920]/25 hover:bg-[#E26710] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47920] focus-visible:ring-offset-2"
        >
          <span>{config.buttons.continue}</span>
          <ChevronRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
