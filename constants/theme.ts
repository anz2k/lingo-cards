export type ThemePreference = 'system' | 'light' | 'dark';

export interface ThemeColors {
  background: string;
  playBackground: string;
  surface: string;
  surfaceElevated: string;
  inputBackground: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  warningText: string;
  purple: string;
  purpleDark: string;
  purpleSoftText: string;
  orange: string;
  overlay: string;
}

export const lightColors: ThemeColors = {
  background: '#F5F7FA',
  playBackground: '#EDF2F7',
  surface: '#FFFFFF',
  surfaceElevated: '#F7FAFC',
  inputBackground: '#EDF2F7',
  border: '#EDF2F7',
  borderStrong: '#E2E8F0',
  textPrimary: '#2D3748',
  textSecondary: '#4A5568',
  textMuted: '#718096',
  primary: '#4299E1',
  primarySoft: '#EBF8FF',
  success: '#48BB78',
  successSoft: '#C6F6D5',
  danger: '#F56565',
  dangerSoft: '#FED7D7',
  warning: '#D69E2E',
  warningSoft: '#FEFCBF',
  warningText: '#B7791F',
  purple: '#9F7AEA',
  purpleDark: '#6B46C1',
  purpleSoftText: '#E9D8FD',
  orange: '#ED8936',
  overlay: 'rgba(0,0,0,0.5)',
};

export const darkColors: ThemeColors = {
  background: '#0F172A',
  playBackground: '#0B1120',
  surface: '#1E293B',
  surfaceElevated: '#273549',
  inputBackground: '#273549',
  border: '#334155',
  borderStrong: '#475569',
  textPrimary: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  primary: '#60A5FA',
  primarySoft: '#1E3A5F',
  success: '#34D399',
  successSoft: '#064E3B',
  danger: '#F87171',
  dangerSoft: '#7F1D1D',
  warning: '#FBBF24',
  warningSoft: '#451A03',
  warningText: '#FCD34D',
  purple: '#A78BFA',
  purpleDark: '#5B21B6',
  purpleSoftText: '#DDD6FE',
  orange: '#FB923C',
  overlay: 'rgba(0,0,0,0.72)',
};
