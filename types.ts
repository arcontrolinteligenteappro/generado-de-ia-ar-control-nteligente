
export enum AppTab {
  VOICE = 'VOICE',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  CONVERTER = 'CONVERTER',
  CALCULATOR = 'CALCULATOR'
}

export type Language = 'ES' | 'EN';
export type ThemeMode = 'dark' | 'light';
export type InterfaceStyle = 'standard' | 'futuristic';

export interface GenerationState {
  loading: boolean;
  error: string | null;
  resultUrl: string | null;
  progressMessage: string | null;
}

export interface AppConfig {
  language: Language;
  theme: ThemeMode;
  style: InterfaceStyle;
}

export interface PreciseInstructions {
  tone?: string;
  speed?: string;
  pitch?: string;
  style?: string;
  lighting?: string;
  camera?: string;
  emotion?: string;
  formality?: string;
}
