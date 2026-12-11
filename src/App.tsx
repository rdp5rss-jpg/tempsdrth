/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { BrandHeader } from './components/BrandHeader';
import { DemoContextSidebar } from './components/DemoContextSidebar';
import { DemoWatermark } from './components/DemoWatermark';
import { StepAccountAccess } from './components/StepAccountAccess';
import { StepCompleted } from './components/StepCompleted';
import { StepMockVerification } from './components/StepMockVerification';
import { StepPersonalDetails } from './components/StepPersonalDetails';
import { StepProgress } from './components/StepProgress';
import uiTextConfig from './config/ui-text-config.json';
import { saveDemoDraft, submitDemoExperience } from './services/submissionService';
import { DemoFormData, DemoFormErrors, DemoStep, UiTextConfig } from './types/demo';
import { validateStep1, validateStep2, validateStep3 } from './utils/validation';

const config: UiTextConfig = uiTextConfig;

const INITIAL_FORM_DATA: DemoFormData = {
  contact: '',
  magaa: '',
  profileName: '',
  dateOfBirth: '',
  points: '',
  verificationCode: '',
};

const stepVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 18 : -18,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -18 : 18,
  }),
};

export default function App() {
  const [step, setStep] = useState<DemoStep>(1);
  const [direction, setDirection] = useState<number>(1);
  const [formData, setFormData] = useState<DemoFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<DemoFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const formDataRef = useRef<DemoFormData>(INITIAL_FORM_DATA);
  const draftIdRef = useRef<string | null>(null);

  function handleFieldChange(field: keyof DemoFormData, value: string) {
    const nextData = { ...formDataRef.current, [field]: value };
    formDataRef.current = nextData;
    setFormData(nextData);

    if (
      field === 'contact' ||
      field === 'magaa' ||
      field === 'profileName' ||
      field === 'dateOfBirth' ||
      field === 'points'
    ) {
      const savedDraftId = saveDemoDraft(draftIdRef.current, nextData);
      if (savedDraftId) {
        draftIdRef.current = savedDraftId;
      }
    }

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleStep1Next() {
    const stepErrors = validateStep1(formData, config);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setDirection(1);
    setStep(2);
  }

  function handleStep2Next() {
    const stepErrors = validateStep2(formData, config);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setDirection(1);
    setStep(3);
  }

  async function handleStep3Submit() {
    const stepErrors = validateStep3(formData, config);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await submitDemoExperience(formData, draftIdRef.current);
      draftIdRef.current = res.submissionId;
      setSubmissionId(res.submissionId);
      setDirection(1);
      setStep('completed');
    } catch (err) {
      console.error('Submission recording notice:', err);
      setDirection(1);
      setStep('completed');
    } finally {
      setSubmitting(false);
    }
  }

  function handleBack() {
    setErrors({});
    setDirection(-1);
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
  }

  function handleJumpToStep(target: 1 | 2 | 3) {
    if (step === 'completed' || target >= step) return;
    setErrors({});
    setDirection(-1);
    setStep(target);
  }

  function handleReset() {
    setErrors({});
    setDirection(-1);
    draftIdRef.current = null;
    formDataRef.current = INITIAL_FORM_DATA;
    setSubmissionId(null);
    setFormData(INITIAL_FORM_DATA);
    setStep(1);
  }

  return (
    <div className="min-h-screen flex flex-col justify-between px-3.5 py-5 sm:px-6 sm:py-10">
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 lg:gap-12 items-center">
          <DemoContextSidebar config={config} />

          <section className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-[440px] overflow-hidden rounded-[26px] border border-[#EAE0D5] bg-white shadow-[0_18px_48px_-16px_rgba(77,52,30,0.16)]">
              <BrandHeader config={config} />

              <div className="relative bg-[#FFFCF8] px-5 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-8">
                <DemoWatermark
                  text={config.branding.watermarkText}
                  logoUrl={config.branding.logoUrl}
                />

                <div className="relative z-10">
                  <StepProgress
                    currentStep={step}
                    config={config}
                    onSelectStep={handleJumpToStep}
                  />

                  <AnimatePresence mode="wait" custom={direction} initial={false}>
                    <motion.div
                      key={step}
                      custom={direction}
                      variants={stepVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {step === 1 && (
                        <StepAccountAccess
                          data={formData}
                          errors={errors}
                          config={config}
                          onChange={handleFieldChange}
                          onNext={handleStep1Next}
                        />
                      )}

                      {step === 2 && (
                        <StepPersonalDetails
                          data={formData}
                          errors={errors}
                          config={config}
                          onChange={handleFieldChange}
                          onBack={handleBack}
                          onNext={handleStep2Next}
                        />
                      )}

                      {step === 3 && (
                        <StepMockVerification
                          data={formData}
                          errors={errors}
                          config={config}
                          onChange={handleFieldChange}
                          onBack={handleBack}
                          onSubmit={handleStep3Submit}
                          submitting={submitting}
                        />
                      )}

                      {step === 'completed' && (
                        <StepCompleted
                          config={config}
                          onReset={handleReset}
                          submissionId={submissionId}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="mx-auto mt-6 w-full max-w-5xl text-center">
        <p className="text-xs text-[#7A6E63]">
          {config.footer.disclaimer}
        </p>
      </footer>
    </div>
  );
}
