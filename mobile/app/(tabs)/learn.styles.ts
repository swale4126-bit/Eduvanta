// Learn Tab Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createLearnScreenStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.base,
    },
    screenTitle: {
      ...(theme.typography['h1'] as object),
      color: theme.colors.textPrimary,
    },
    screenSubtitle: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xxs,
    },
    gradeStreamRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.md,
    },
    chip: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.full,
      borderWidth: 1,
    },
    chipText: {
      ...(theme.typography['caption'] as object),
      fontWeight: '600',
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginTop: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    searchIcon: {
      fontSize: 16,
    },
    searchPlaceholder: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textMuted,
      flex: 1,
    },
    subjectGrid: {
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.xxxl,
      paddingTop: theme.spacing.md,
    },
    subjectRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    emptyContainer: {
      paddingTop: theme.spacing.xxxl,
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    emptyEmoji: {
      fontSize: 48,
    },
    emptyTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    emptySubtitle: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
      textAlign: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    setupLink: {
      ...(theme.typography['label'] as object),
      color: theme.colors.primary,
      fontWeight: '600',
      marginTop: theme.spacing.sm,
    },
  });
