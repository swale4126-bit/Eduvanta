// Eduvanta Light Theme Specification & Master Theme Types

import { TextStyle, ViewStyle } from 'react-native';
import { baseColors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryMuted: string;
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;
  secondaryMuted: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  accentMuted: string;

  background: string;
  surface: string;
  surfaceSubtle: string;
  surfaceElevated: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  border: string;
  borderSubtle: string;
  borderFocus: string;

  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  error: string;
  errorBg: string;
  info: string;
  infoBg: string;

  subjects: {
    physics: string;
    chemistry: string;
    biology: string;
    math: string;
    english: string;
    history: string;
    geography: string;
    economics: string;
  };
}

export interface Theme {
  isDark: boolean;
  colors: ThemeColors;
  typography: Record<string, TextStyle>;
  spacing: Record<string, number>;
  radius: Record<string, number>;
  shadows: Record<string, ViewStyle>;
}

export const lightTheme: Theme = {
  isDark: false,
  colors: {
    // Brand
    primary: baseColors.primary,
    primaryLight: baseColors.primaryLight,
    primaryDark: baseColors.primaryDark,
    primaryMuted: baseColors.primaryMuted,
    secondary: baseColors.secondary,
    secondaryLight: baseColors.secondaryLight,
    secondaryDark: baseColors.secondaryDark,
    secondaryMuted: baseColors.secondaryMuted,
    accent: baseColors.accent,
    accentLight: baseColors.accentLight,
    accentDark: baseColors.accentDark,
    accentMuted: baseColors.accentMuted,

    // Surfaces & Backgrounds
    background: baseColors.gray50,
    surface: baseColors.white,
    surfaceSubtle: baseColors.gray100,
    surfaceElevated: baseColors.white,

    // Text & Content
    textPrimary: baseColors.gray900,
    textSecondary: baseColors.gray600,
    textMuted: baseColors.gray400,
    textInverse: baseColors.white,

    // Borders & Dividers
    border: baseColors.gray200,
    borderSubtle: baseColors.gray100,
    borderFocus: baseColors.primary,

    // Feedback
    success: baseColors.success,
    successBg: baseColors.successBackground,
    warning: baseColors.warning,
    warningBg: baseColors.warningBackground,
    error: baseColors.error,
    errorBg: baseColors.errorBackground,
    info: baseColors.info,
    infoBg: baseColors.infoBackground,

    // Subjects
    subjects: {
      physics: baseColors.physics,
      chemistry: baseColors.chemistry,
      biology: baseColors.biology,
      math: baseColors.math,
      english: baseColors.english,
      history: baseColors.history,
      geography: baseColors.geography,
      economics: baseColors.economics,
    },
  },
  typography,
  spacing,
  radius,
  shadows,
};
