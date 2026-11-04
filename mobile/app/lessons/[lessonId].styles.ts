// Lesson Reader Stylesheet

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createLessonReaderStyles = (theme: Theme) => {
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
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[1],
      paddingVertical: theme.spacing[1],
      paddingHorizontal: theme.spacing[2],
      borderRadius: theme.radius.sm,
    },
    backIcon: {
      fontSize: 20,
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    backText: {
      ...theme.typography.bodySmall,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },
    topBarActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
    },
    fontButton: {
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 4,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    fontButtonText: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    iconButton: {
      padding: theme.spacing[2],
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
    },
    scrollContent: {
      padding: theme.spacing[4],
      paddingBottom: theme.spacing[8],
      gap: theme.spacing[4],
    },
    breadcrumbRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: theme.spacing[1],
    },
    breadcrumbText: {
      ...theme.typography.caption,
      color: theme.colors.textMuted,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    lessonHeader: {
      gap: theme.spacing[2],
    },
    lessonTitle: {
      ...theme.typography.h1,
      color: theme.colors.textPrimary,
      fontSize: 24,
      lineHeight: 30,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing[2],
      marginTop: 2,
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 4,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
      gap: 4,
    },
    badgeCompleted: {
      backgroundColor: theme.colors.successBg,
    },
    badgeText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    badgeTextCompleted: {
      color: theme.colors.success,
      fontWeight: '700',
    },
    // Content Card Container
    readerCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing[4],
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      ...theme.shadows.sm,
    },
    // Source Reference Box
    sourceCard: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      padding: theme.spacing[3],
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.primary,
      gap: 4,
    },
    sourceTitle: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    sourceText: {
      ...theme.typography.bodySmall,
      color: theme.colors.textPrimary,
      fontStyle: 'italic',
    },
    // Mark as Completed & Learning Actions
    completeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing[3],
      borderRadius: theme.radius.md,
      gap: theme.spacing[2],
      ...theme.shadows.sm,
    },
    completeButtonActive: {
      backgroundColor: theme.colors.success,
    },
    completeButtonText: {
      ...theme.typography.body,
      fontWeight: '700',
      color: theme.colors.textInverse,
    },
    // Contextual Action Buttons
    actionButtonsRow: {
      flexDirection: 'row',
      gap: theme.spacing[3],
    },
    contextCard: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      gap: theme.spacing[2],
    },
    contextCardIcon: {
      fontSize: 22,
    },
    contextCardTitle: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    contextCardSub: {
      ...theme.typography.caption,
      fontSize: 11,
      color: theme.colors.textSecondary,
    },
    // Sibling Lessons Navigation
    siblingNavRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: theme.spacing[3],
      marginTop: theme.spacing[2],
    },
    siblingButton: {
      flex: 1,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.md,
      padding: theme.spacing[3],
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      gap: 4,
    },
    siblingLabel: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    siblingTitle: {
      ...theme.typography.bodySmall,
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
  });
};
