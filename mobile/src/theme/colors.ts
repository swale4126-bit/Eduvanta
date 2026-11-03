// Eduvanta Design Tokens - Color Palette

export const baseColors = {
  // Brand Primary (Deep Trust Blue / Educational Indigo)
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryDark: '#1D4ED8',
  primaryMuted: '#DBEAFE',

  // Brand Secondary (Emerald Growth / Practical Mastery)
  secondary: '#059669',
  secondaryLight: '#10B981',
  secondaryDark: '#047857',
  secondaryMuted: '#D1FAE5',

  // Accent & Highlights (Warm Amber / AI Intelligence Gold)
  accent: '#F59E0B',
  accentLight: '#FBBF24',
  accentDark: '#D97706',
  accentMuted: '#FEF3C7',

  // Subject-specific accents
  physics: '#6366F1',     // Indigo
  chemistry: '#EC4899',   // Pink / Magenta
  biology: '#10B981',     // Emerald Green
  math: '#F97316',        // Orange
  english: '#06B6D4',     // Cyan
  history: '#8B5CF6',     // Violet
  geography: '#14B8A6',   // Teal
  economics: '#EAB308',   // Yellow

  // Feedback & State Tokens
  success: '#16A34A',
  successBackground: '#DCFCE7',
  warning: '#D97706',
  warningBackground: '#FEF3C7',
  error: '#DC2626',
  errorBackground: '#FEE2E2',
  info: '#0284C7',
  infoBackground: '#E0F2FE',

  // Monochrome / Neutrals
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F8FAFC',
  gray100: '#F1F5F9',
  gray200: '#E2E8F0',
  gray300: '#CBD5E1',
  gray400: '#94A3B8',
  gray500: '#64748B',
  gray600: '#475569',
  gray700: '#334155',
  gray800: '#1E293B',
  gray900: '#0F172A',
  gray950: '#020617',
} as const;
