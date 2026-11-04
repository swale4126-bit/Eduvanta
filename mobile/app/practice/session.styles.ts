// Practice Session Screen Stylesheet

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createSessionStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[3],
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderSubtle,
      backgroundColor: theme.colors.surface,
    },
    exitButton: {
      padding: theme.spacing[2],
      borderRadius: theme.radius.sm,
    },
    exitIcon: {
      fontSize: 18,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    timerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceSubtle,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: 4,
      borderRadius: theme.radius.full,
      gap: 4,
    },
    timerText: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    // Progress Header
    progressSection: {
      paddingHorizontal: theme.spacing[4],
      paddingVertical: theme.spacing[2],
      gap: theme.spacing[1],
    },
    progressMetaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    progressPercent: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    progressBarTrack: {
      height: 6,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.full,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.full,
    },
    // Scroll Area
    scrollContent: {
      padding: theme.spacing[4],
      paddingBottom: 100,
    },
    // Bottom Sticky Actions
    bottomBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: theme.spacing[4],
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderSubtle,
      ...theme.shadows.lg,
    },
    actionButton: {
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.shadows.sm,
    },
    actionButtonDisabled: {
      backgroundColor: theme.colors.border,
      opacity: 0.6,
    },
    actionButtonSuccess: {
      backgroundColor: theme.colors.success,
    },
    actionButtonText: {
      ...theme.typography.body,
      fontWeight: '700',
      color: theme.colors.textInverse,
    },
  });
};
