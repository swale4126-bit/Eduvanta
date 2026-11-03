// Register Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createRegisterStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingBottom: theme.spacing.xxxl,
    },
    header: {
      alignItems: 'center',
      marginBottom: theme.spacing.xl,
      paddingTop: theme.spacing.md,
    },
    brandBadge: {
      width: 56,
      height: 56,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.md,
    },
    brandEmoji: {
      fontSize: 28,
    },
    title: {
      ...(theme.typography['h1'] as object),
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    subtitle: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: theme.spacing.xs,
      paddingHorizontal: theme.spacing.lg,
    },
    formCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xxl,
      padding: theme.spacing.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...(theme.shadows['sm'] as object),
    },
    generalError: {
      padding: theme.spacing.md,
      backgroundColor: theme.colors.errorBg,
      borderRadius: theme.radius.md,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.error,
    },
    generalErrorText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.error,
      textAlign: 'center',
      fontWeight: '600',
    },
    fieldLabel: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
      marginBottom: theme.spacing.xs,
    },
    gradeRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    gradeChip: {
      flex: 1,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.radius.lg,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
    },
    gradeChipText: {
      ...(theme.typography['caption'] as object),
      fontWeight: '700',
    },
    streamRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
    },
    streamCard: {
      flex: 1,
      padding: theme.spacing.sm,
      borderRadius: theme.radius.lg,
      borderWidth: 1.5,
      alignItems: 'center',
      gap: 2,
    },
    streamIcon: {
      fontSize: 18,
    },
    streamTitle: {
      ...(theme.typography['caption'] as object),
      fontWeight: '700',
      textAlign: 'center',
    },
    switchRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: theme.spacing.xl,
      gap: theme.spacing.xs,
    },
    switchText: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
    },
    switchLink: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.primary,
      fontWeight: '700',
    },
  });
