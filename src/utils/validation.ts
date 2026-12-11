import { DemoFormData, DemoFormErrors, UiTextConfig } from '../types/demo';

export function validateStep1(data: DemoFormData, config: UiTextConfig): DemoFormErrors {
  const errors: DemoFormErrors = {};

  const contact = data.contact.trim();
  if (!contact) {
    errors.contact = config.validation.contactRequired;
  } else if (contact.length < 5) {
    errors.contact = config.validation.contactInvalid;
  }

  const magaa = data.magaa.trim();
  if (!magaa) {
    errors.magaa = config.validation.magaaRequired;
  }

  return errors;
}

export function validateStep2(data: DemoFormData, config: UiTextConfig): DemoFormErrors {
  const errors: DemoFormErrors = {};

  if (!data.profileName.trim()) {
    errors.profileName = config.validation.profileNameRequired;
  }

  if (!data.dateOfBirth.trim()) {
    errors.dateOfBirth = config.validation.dateOfBirthRequired;
  }

  const pointsTrimmed = data.points.trim();
  if (!pointsTrimmed) {
    errors.points = config.validation.pointsRequired;
  } else {
    const parsed = Number(pointsTrimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
      errors.points = config.validation.pointsInvalid;
    }
  }

  return errors;
}

export function validateStep3(data: DemoFormData, config: UiTextConfig): DemoFormErrors {
  const errors: DemoFormErrors = {};
  const salaryTrimmed = data.expectedSalary.trim();

  if (!salaryTrimmed) {
    errors.expectedSalary = config.validation.expectedSalaryRequired;
  } else {
    const parsed = Number(salaryTrimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      errors.expectedSalary = config.validation.expectedSalaryInvalid;
    }
  }

  return errors;
}
