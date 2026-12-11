import { DemoFormData, DemoFormErrors, UiTextConfig } from '../types/demo';

export function validateStep1(data: DemoFormData, config: UiTextConfig): DemoFormErrors {
  const errors: DemoFormErrors = {};

  const contact = data.contact.trim();
  if (!contact) {
    errors.contact = config.validation.contactRequired;
  } else if (contact.length < 5) {
    errors.contact = config.validation.contactInvalid;
  }

  const accessCode = data.accessCode.trim();
  if (!accessCode) {
    errors.accessCode = config.validation.accessCodeRequired;
  } else if (accessCode.length < 4) {
    errors.accessCode = config.validation.accessCodeShort;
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
  const code = data.verificationCode.trim();

  if (!code) {
    errors.verificationCode = config.validation.verificationCodeRequired;
  } else if (!/^\d{6}$/.test(code)) {
    errors.verificationCode = config.validation.verificationCodeInvalid;
  }

  return errors;
}
