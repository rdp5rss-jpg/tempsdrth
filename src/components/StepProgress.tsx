import { Check } from 'lucide-react';
import { DemoStep, UiTextConfig } from '../types/demo';

interface StepProgressProps {
  currentStep: DemoStep;
  config: UiTextConfig;
  onSelectStep?: (step: 1 | 2 | 3) => void;
}

export function StepProgress({ currentStep, config, onSelectStep }: StepProgressProps) {
  const numericStep = currentStep === 'completed' ? 4 : currentStep;

  const steps: { id: 1 | 2 | 3; label: string }[] = [
    { id: 1, label: config.steps.account },
    { id: 2, label: config.steps.details },
    { id: 3, label: config.steps.verification },
  ];

  return (
    <div className="w-full pt-1 pb-6">
      <div className="mx-auto flex max-w-[340px] items-start justify-between">
        {steps.map((step, index) => {
          const isCompleted = numericStep > step.id;
          const isActive = numericStep === step.id;
          const canClick = isCompleted && onSelectStep && currentStep !== 'completed';

          return (
            <div key={step.id} className="flex flex-1 items-start last:flex-none">
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && onSelectStep(step.id)}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`${step.label} (${step.id})`}
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47920] focus-visible:ring-offset-2 ${
                    isCompleted
                      ? 'bg-[#9E5210] text-white shadow-sm hover:bg-[#87440B] cursor-pointer'
                      : isActive
                        ? 'bg-[#F47920] text-white ring-4 ring-[#F47920]/20 shadow-sm cursor-default'
                        : 'border border-[#E2D8CE] bg-white text-[#8D8278] cursor-default'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
                  ) : (
                    <span>{step.id}</span>
                  )}
                </button>

                <span
                  className={`mt-2 text-center text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-[#26211D] font-semibold'
                      : isCompleted
                        ? 'text-[#9E5210]'
                        : 'text-[#8D8278]'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div className="mt-5 flex-1 px-2">
                  <div
                    className={`h-[1.5px] w-full transition-colors duration-300 ${
                      numericStep > step.id ? 'bg-[#9E5210]/55' : 'bg-[#E5DCD3]'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {currentStep !== 'completed' && (
        <p className="mt-6 text-center text-xs font-bold tracking-[0.16em] uppercase text-[#9E5210]">
          {config.stepCounter.prefix} {currentStep} {config.stepCounter.connector} 3
        </p>
      )}
    </div>
  );
}
