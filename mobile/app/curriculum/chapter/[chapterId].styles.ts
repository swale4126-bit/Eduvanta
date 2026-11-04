// Chapter Details Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../../src/theme/lightTheme';

export const createChapterDetailsStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl,
    },
    topNav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md,
      marginBottom: theme.spacing.sm,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.xs,
    },
    backIcon: {
      fontSize: 20,
      color: theme.colors.textPrimary,
    },
    backText: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    chapterHeaderCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xxl,
      padding: theme.spacing.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.xl,
      gap: theme.spacing.sm,
      ...(theme.shadows['sm'] as object),
    },
    breadcrumb: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.primary,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    chapterTitle: {
      ...(theme.typography['h1'] as object),
      color: theme.colors.textPrimary,
    },
    chapterDescription: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textSecondary,
      lineHeight: 22,
    },
    sectionTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.md,
    },
    topicCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.md,
      gap: theme.spacing.md,
      ...(theme.shadows['sm'] as object),
    },
    topicHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing.md,
    },
    topicNumberBadge: {
      width: 32,
      height: 32,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    topicNumberText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.primaryDark,
    },
    topicInfo: {
      flex: 1,
    },
    topicTitle: {
      ...(theme.typography['label'] as object),
      fontSize: 16,
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
    topicDescription: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    lessonSection: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      paddingTop: theme.spacing.sm,
      gap: theme.spacing.sm,
    },
    lessonItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.colors.surfaceSubtle,
      padding: theme.spacing.md,
      borderRadius: theme.radius.lg,
    },
    lessonTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
      flex: 1,
    },
    durationBadge: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
    },
    durationText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    topicActionsRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.xs,
    },
    actionChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    actionChipText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
  });
