// Home Screen Styles — Module 2

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createHomeScreenStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl,
    },
    greetingSection: {
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.base,
    },
    greetingSubtitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      fontWeight: '600',
    },
    greetingName: {
      ...(theme.typography['h1'] as object),
      color: theme.colors.textPrimary,
      marginTop: theme.spacing.xxs,
    },
    greetingGrade: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xxs,
    },

    // Section headers
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: theme.spacing.xl,
      marginBottom: theme.spacing.md,
    },
    sectionTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
    },
    sectionLink: {
      ...(theme.typography['label'] as object),
      color: theme.colors.primary,
      fontWeight: '600',
    },

    // Continue learning card
    continueCard: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      ...(theme.shadows['md'] as object),
    },
    continueCardLabel: {
      ...(theme.typography['caption'] as object),
      color: 'rgba(255,255,255,0.75)',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontWeight: '600',
    },
    continueCardTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textInverse,
      marginTop: theme.spacing.xxs,
    },
    continueCardSubtitle: {
      ...(theme.typography['bodySmall'] as object),
      color: 'rgba(255,255,255,0.8)',
      marginTop: theme.spacing.xxs,
    },
    continueCardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: theme.spacing.md,
    },
    progressBarContainer: {
      flex: 1,
      height: 5,
      backgroundColor: 'rgba(255,255,255,0.25)',
      borderRadius: theme.radius.full,
      marginRight: theme.spacing.md,
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.colors.textInverse,
      borderRadius: theme.radius.full,
    },
    continueCardProgressText: {
      ...(theme.typography['caption'] as object),
      color: 'rgba(255,255,255,0.85)',
      fontWeight: '600',
    },

    // Quick actions grid
    quickActionsGrid: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    quickActionCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.base,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      gap: theme.spacing.sm,
      ...(theme.shadows['sm'] as object),
    },
    quickActionIconContainer: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    quickActionEmoji: {
      fontSize: 22,
    },
    quickActionTitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
      textAlign: 'center',
    },

    // Daily goal card
    goalCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...(theme.shadows['sm'] as object),
    },
    goalRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    goalLabel: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textSecondary,
    },
    goalValue: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.primary,
    },
    goalBarTrack: {
      height: 8,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.full,
      marginTop: theme.spacing.md,
      overflow: 'hidden',
    },
    goalBarFill: {
      height: '100%',
      backgroundColor: theme.colors.secondary,
      borderRadius: theme.radius.full,
    },
    goalFooterText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      marginTop: theme.spacing.sm,
    },

    // Subject cards horizontal scroll
    subjectScrollContent: {
      gap: theme.spacing.md,
      paddingRight: theme.spacing.screenPadding,
    },
  });
