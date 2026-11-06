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
    // 4-Year University Entrance Progression Bridge Banner
    progressionBanner: {
      backgroundColor: theme.colors.primary + '10',
      borderWidth: 1.5,
      borderColor: theme.colors.primary + '30',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      marginTop: theme.spacing.md,
      ...(theme.shadows['sm'] as object),
    },
    progressionIconContainer: {
      width: 42,
      height: 42,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    progressionContent: {
      flex: 1,
    },
    progressionTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
    progressionSubtitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    progressionArrow: {
      ...(theme.typography['label'] as object),
      color: theme.colors.primary,
      fontWeight: '700',
    },
    // Virtual Labs Banner
    labsBanner: {
      backgroundColor: '#312E8112',
      borderWidth: 1.5,
      borderColor: '#312E8130',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      marginTop: theme.spacing.sm,
      ...(theme.shadows['sm'] as object),
    },
    labsIconContainer: {
      width: 42,
      height: 42,
      borderRadius: theme.radius.md,
      backgroundColor: '#4338CA',
      alignItems: 'center',
      justifyContent: 'center',
    },
    labsContent: {
      flex: 1,
    },
    labsTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
    labsSubtitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    labsArrow: {
      ...(theme.typography['label'] as object),
      color: '#4338CA',
      fontWeight: '700',
    },
  });
