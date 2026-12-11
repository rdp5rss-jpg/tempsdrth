import { AlertCircle } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  rightElement?: ReactNode;
}

export function FormField({
  id,
  label,
  required = true,
  error,
  rightElement,
  className = '',
  ...inputProps
}: FormFieldProps) {
  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[13.5px] font-semibold tracking-tight text-[#4D341E]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#C83E2B]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full min-h-[50px] rounded-xl border bg-white px-4 py-3 text-[15px] text-[#26211D] placeholder:text-[#9A9087] transition-all duration-150 focus:outline-none ${
            rightElement ? 'pr-12' : ''
          } ${
            error
              ? 'border-[#C83E2B] ring-2 ring-[#C83E2B]/15'
              : 'border-[#DCD3C9] hover:border-[#C7B9AA] focus:border-[#F47920] focus:ring-2 focus:ring-[#F47920]/20'
          } ${className}`}
          {...inputProps}
        />

        {rightElement && (
          <div className="absolute inset-y-0 right-2 flex items-center">
            {rightElement}
          </div>
        )}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 pt-0.5 text-xs font-medium text-[#C83E2B]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
