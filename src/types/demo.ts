import uiTextConfig from '../config/ui-text-config.json';

export type UiTextConfig = typeof uiTextConfig;

export type DemoStep = 1 | 2 | 3 | 'completed';

export interface DemoFormData {
  contact: string;
  accessCode: string;
  profileName: string;
  dateOfBirth: string;
  points: string;
  verificationCode: string;
}

export type DemoFormErrors = Partial<Record<keyof DemoFormData, string>>;
