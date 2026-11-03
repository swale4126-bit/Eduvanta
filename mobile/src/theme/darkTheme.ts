// Eduvanta Dark Theme Specification

import { baseColors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { radius } from './radius';
import { shadows } from './shadows';
import { Theme } from './lightTheme';

export const darkTheme: Theme = {
  isDark: true,
  colors: {
    // Brand
    primary: baseColors.primaryLight,
    primaryLight: '#60A5FA',
    primaryDark: baseColors.primary,
    primaryMuted: '#1E3A8A',
    secondary: baseColors.secondaryLight,
    secondaryLight: '#34D399',
    secondaryDark: baseColors.secondary,
    secondaryMuted: '#064E3B',
    accent: baseColors.accentLight,
    accentLight: '#FDE68A',
    accentDark: baseColors.accent,
    accentMuted: '#78350F',

    // Surfaces & Backgrounds
    background: baseColors.gray950,
    surface: baseColors.gray900,
    surfaceSubtle: '#1E293B',
    surfaceElevated: '#334155',

    // Text & Content
    textPrimary: baseColors.gray50,
    textSecondary: baseColors.gray300,
    textMuted: baseColors.gray500,
    textInverse: baseColors.gray950,

    // Borders & Dividers
    border: '#1E293B',
    borderSubtle: '#334155',
    borderFocus: baseColors.primaryLight,

    // Feedback
    success: '#22C55E',
    successBg: '#052E16',
    warning: '#FBBF24',
    warningBg: '#451A03',
    error: '#EF4444',
    errorBg: '#450A0A',
    info: '#38BDF8',
    infoBg: '#082F49',

    // Subjects
    subjects: {
      physics: '#818CF8',
      chemistry: '#F472B6',
      biology: '#34D399',
      math: '#FB923C',
      english: '#38BDF8',
      history: '#A78BFA',
      geography: '#2DD4BF',
      economics: '#FACC15',
    },
  },
  typography,
  spacing,
  radius,
  shadows,
};
