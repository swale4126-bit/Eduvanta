// SubjectCard Styles — Module 2

import { StyleSheet } from 'react-native';
import { Theme } from '../../theme/lightTheme';

export type SubjectCardSize = 'compact' | 'large';

export const createSubjectCardStyles = (theme: Theme, size: SubjectCardSize = 'compact') =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      overflow: 'hidden',
      ...(theme.shadows['sm'] as object),
      ...(size === 'compact'
        ? { width: 140, padding: theme.spacing.md }
        : { padding: theme.spacing.base }),
    },
    cardPressed: {
      opacity: 0.92,
      transform: [{ scale: 0.98 }],
    },
    accentStripe: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 4,
    },
    iconContainer: {
      width: size === 'compact' ? 40 : 48,
      height: size === 'compact' ? 40 : 48,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: size === 'compact' ? theme.spacing.sm : theme.spacing.md,
      marginBottom: theme.spacing.sm,
    },
    iconEmoji: {
      fontSize: size === 'compact' ? 20 : 26,
    },
    subjectName: {
      ...(theme.typography[size === 'compact' ? 'label' : 'h3'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
    chaptersLabel: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      marginTop: theme.spacing.xxs,
    },
    progressBarTrack: {
      height: 4,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.full,
      marginTop: theme.spacing.md,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: theme.radius.full,
    },
    progressLabel: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      marginTop: theme.spacing.xxs,
    },
  });
