// Question Card Stylesheet

import { StyleSheet } from 'react-native';
import { Theme } from '../../theme/lightTheme';

export const createQuestionCardStyles = (theme: Theme) => {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing[4],
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      ...theme.shadows.md,
      gap: theme.spacing[3],
    },
    topMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    badgesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    difficultyBadge: {
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 2,
      borderRadius: theme.radius.full,
    },
    difficultyEasy: {
      backgroundColor: theme.colors.successBg,
    },
    difficultyMedium: {
      backgroundColor: theme.colors.warningBg,
    },
    difficultyHard: {
      backgroundColor: theme.colors.errorBg,
    },
    difficultyText: {
      ...theme.typography.caption,
      fontWeight: '700',
      fontSize: 11,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    difficultyTextEasy: {
      color: theme.colors.success,
    },
    difficultyTextMedium: {
      color: theme.colors.warning,
    },
    difficultyTextHard: {
      color: theme.colors.error,
    },
    topicBadge: {
      backgroundColor: theme.colors.surfaceSubtle,
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 2,
      borderRadius: theme.radius.full,
    },
    topicBadgeText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    bookmarkButton: {
      padding: theme.spacing[1],
    },
    bookmarkIcon: {
      fontSize: 20,
    },
    // Prompt
    promptText: {
      ...theme.typography.body,
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    // Options List
    optionsList: {
      gap: theme.spacing[2],
      marginTop: theme.spacing[1],
    },
    optionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing[3],
      borderRadius: theme.radius.md,
      borderWidth: 1.5,
      borderColor: theme.colors.borderSubtle,
      backgroundColor: theme.colors.surface,
      gap: theme.spacing[3],
    },
    optionItemSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryMuted,
    },
    optionItemCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: theme.colors.successBg,
    },
    optionItemIncorrect: {
      borderColor: theme.colors.error,
      backgroundColor: theme.colors.errorBg,
    },
    optionBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: theme.colors.surfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    optionBadgeSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    optionBadgeCorrect: {
      backgroundColor: theme.colors.success,
      borderColor: theme.colors.success,
    },
    optionBadgeIncorrect: {
      backgroundColor: theme.colors.error,
      borderColor: theme.colors.error,
    },
    optionBadgeText: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    optionBadgeTextInverse: {
      color: theme.colors.textInverse,
    },
    optionText: {
      flex: 1,
      ...theme.typography.body,
      fontSize: 15,
      color: theme.colors.textPrimary,
    },
    optionTextBold: {
      fontWeight: '700',
    },
    // Explanation Drawer
    explanationBox: {
      marginTop: theme.spacing[2],
      padding: theme.spacing[3],
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surfaceSubtle,
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.primary,
      gap: theme.spacing[2],
    },
    explanationHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    explanationTitle: {
      ...theme.typography.caption,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      color: theme.colors.textSecondary,
    },
    explanationText: {
      ...theme.typography.bodySmall,
      color: theme.colors.textPrimary,
      lineHeight: 20,
    },
    askAiChip: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.primaryMuted,
      paddingHorizontal: theme.spacing[3],
      paddingVertical: 6,
      borderRadius: theme.radius.full,
      gap: theme.spacing[1],
      marginTop: 2,
    },
    askAiChipText: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    sourceTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: theme.colors.surfaceSubtle,
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 2,
      borderRadius: theme.radius.sm,
      marginTop: 2,
    },
    sourceTagText: {
      ...theme.typography.caption,
      fontSize: 11,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    prereqBox: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      padding: theme.spacing[2],
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.secondary,
      gap: 2,
      marginTop: 2,
    },
    prereqTitle: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.secondary,
      fontSize: 11,
    },
    prereqText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      fontSize: 11,
      lineHeight: 16,
    },
  });
};
