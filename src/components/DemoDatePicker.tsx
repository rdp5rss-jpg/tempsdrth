import { AlertCircle, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UiTextConfig } from '../types/demo';

interface DemoDatePickerProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  error?: string;
  config: UiTextConfig;
  onChange: (value: string) => void;
}

function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    };
  }
  return { year: 1996, month: 5, day: 14 };
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function DemoDatePicker({
  id,
  label,
  value,
  placeholder,
  error,
  config,
  onChange,
}: DemoDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initial = parseIsoDate(value);
  const [draftYear, setDraftYear] = useState(initial.year);
  const [draftMonth, setDraftMonth] = useState(initial.month);
  const [draftDay, setDraftDay] = useState(initial.day);

  useEffect(() => {
    if (value) {
      const parsed = parseIsoDate(value);
      setDraftYear(parsed.year);
      setDraftMonth(parsed.month);
      setDraftDay(parsed.day);
    }
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const maxDays = getDaysInMonth(draftYear, draftMonth);
  const clampedDay = Math.min(draftDay, maxDays);

  const currentYear = 2026;
  const years = Array.from({ length: 85 }, (_, i) => currentYear - 16 - i);
  const days = Array.from({ length: maxDays }, (_, i) => i + 1);

  const formattedValue = value
    ? (() => {
        const parsed = parseIsoDate(value);
        const monthName = config.datePicker.months[parsed.month - 1] ?? '';
        return `${monthName} ${parsed.day}, ${parsed.year}`;
      })()
    : '';

  function handleApply() {
    const paddedMonth = String(draftMonth).padStart(2, '0');
    const paddedDay = String(clampedDay).padStart(2, '0');
    onChange(`${draftYear}-${paddedMonth}-${paddedDay}`);
    setIsOpen(false);
  }

  function handleClear() {
    onChange('');
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[13.5px] font-semibold tracking-tight text-[#4D341E]"
      >
        {label}
        <span className="ml-1 text-[#C83E2B]" aria-hidden="true">
          *
        </span>
      </label>

      <button
        id={id}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full min-h-[50px] items-center justify-between rounded-xl border bg-white px-4 py-3 text-left text-[15px] transition-all duration-150 focus:outline-none ${
          isOpen
            ? 'border-[#F47920] ring-2 ring-[#F47920]/20'
            : error
              ? 'border-[#C83E2B] ring-2 ring-[#C83E2B]/15'
              : 'border-[#DCD3C9] hover:border-[#C7B9AA] focus:border-[#F47920] focus:ring-2 focus:ring-[#F47920]/20'
        }`}
      >
        <span className={formattedValue ? 'text-[#26211D] tabular-nums' : 'text-[#9A9087]'}>
          {formattedValue || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#5C534A] transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#F47920]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={label}
          className="absolute left-0 right-0 z-30 mt-1.5 rounded-2xl border border-[#E4DAD0] bg-white p-4 shadow-xl shadow-[#4D341E]/10"
        >
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor={`${id}-month`}
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7A6E63]"
              >
                {config.datePicker.monthLabel}
              </label>
              <select
                id={`${id}-month`}
                value={draftMonth}
                onChange={(e) => setDraftMonth(Number(e.target.value))}
                className="w-full min-h-[42px] rounded-lg border border-[#DCD3C9] bg-[#FFFCF8] px-2 text-xs font-medium text-[#26211D] focus:border-[#F47920] focus:outline-none"
              >
                {config.datePicker.months.map((m, index) => (
                  <option key={m} value={index + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`${id}-day`}
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7A6E63]"
              >
                {config.datePicker.dayLabel}
              </label>
              <select
                id={`${id}-day`}
                value={clampedDay}
                onChange={(e) => setDraftDay(Number(e.target.value))}
                className="w-full min-h-[42px] rounded-lg border border-[#DCD3C9] bg-[#FFFCF8] px-2 text-xs font-medium text-[#26211D] tabular-nums focus:border-[#F47920] focus:outline-none"
              >
                {days.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`${id}-year`}
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#7A6E63]"
              >
                {config.datePicker.yearLabel}
              </label>
              <select
                id={`${id}-year`}
                value={draftYear}
                onChange={(e) => setDraftYear(Number(e.target.value))}
                className="w-full min-h-[42px] rounded-lg border border-[#DCD3C9] bg-[#FFFCF8] px-2 text-xs font-medium text-[#26211D] tabular-nums focus:border-[#F47920] focus:outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 pt-2 border-t border-[#EFE7DF]">
            <button
              type="button"
              onClick={handleClear}
              className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#695F56] hover:bg-[#F5EFE8] transition-colors"
            >
              {config.datePicker.clearButton}
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="min-h-[38px] rounded-lg bg-[#F47920] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#E26710] transition-colors"
            >
              {config.datePicker.applyButton}
            </button>
          </div>
        </div>
      )}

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
