// Practice Summary Stylesheet

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createSummaryStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      padding: theme.spacing[4],
      paddingBottom: theme.spacing[8],
      gap: theme.spacing[4],
    },
    // Hero Score Card
    scoreHeroCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing[5],
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      ...theme.shadows.md,
      gap: theme.spacing[2],
    },
    percentageCircle: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 4,
      borderColor: theme.colors.primary,
      marginBottom: theme.spacing[2],
    },
    percentageCircleHigh: {
      borderColor: theme.colors.success,
      backgroundColor: theme.colors.successBg,
    },
    percentageCircleLow: {
      borderColor: theme.colors.warning,
      backgroundColor: theme.colors.warningBg,
    },
    percentageText: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    headlineText: {
      ...theme.typography.h2,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    subheadText: {
      ...theme.typography.bodySmall,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    // Stats Summary Grid
    statsRow: {
      flexDirection: 'row',
      width: '100%',
      justifyContent: 'space-around',
      marginTop: theme.spacing[3],
      paddingTop: theme.spacing[3],
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderSubtle,
    },
    statItem: {
      alignItems: 'center',
      gap: 2,
    },
    statNumber: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    statNumberCorrect: {
      color: theme.colors.success,
    },
    statNumberIncorrect: {
      color: theme.colors.error,
    },
    statLabel: {
      ...theme.typography.caption,
      color: theme.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontSize: 11,
    },
    // Review Section
    sectionTitle: {
      ...theme.typography.h3,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing[2],
    },
    reviewList: {
      gap: theme.spacing[3],
    },
    reviewCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing[4],
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      borderLeftWidth: 4,
      ...theme.shadows.sm,
      gap: theme.spacing[2],
    },
    reviewCardCorrect: {
      borderLeftColor: theme.colors.success,
    },
    reviewCardIncorrect: {
      borderLeftColor: theme.colors.error,
    },
    reviewCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    reviewStatusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    reviewStatusText: {
      ...theme.typography.caption,
      fontWeight: '700',
    },
    reviewQuestionPrompt: {
      ...theme.typography.body,
      fontSize: 15,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    reviewExplanationBox: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      padding: theme.spacing[3],
      marginTop: theme.spacing[1],
      gap: 2,
    },
    reviewExplanationTitle: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
    },
    reviewExplanationText: {
      ...theme.typography.bodySmall,
      color: theme.colors.textPrimary,
      lineHeight: 18,
    },
    // Primary Actions
    actionButtons: {
      gap: theme.spacing[3],
      marginTop: theme.spacing[3],
    },
    primaryBtn: {
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.shadows.sm,
    },
    primaryBtnText: {
      ...theme.typography.body,
      fontWeight: '700',
      color: theme.colors.textInverse,
    },
    secondaryBtn: {
      backgroundColor: theme.colors.surfaceSubtle,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    secondaryBtnText: {
      ...theme.typography.body,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    aiAssistBtn: {
      flexDirection: 'row',
      backgroundColor: theme.colors.primaryMuted,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing[2],
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    aiAssistBtnText: {
      ...theme.typography.body,
      fontWeight: '700',
      color: theme.colors.primary,
    },
  });
};
