// Login Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createLoginStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingBottom: theme.spacing.xxxl,
    },
    header: {
      alignItems: 'center',
      marginBottom: theme.spacing.xxl,
      paddingTop: theme.spacing.xl,
    },
    brandBadge: {
      width: 60,
      height: 60,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.md,
    },
    brandEmoji: {
      fontSize: 30,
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
      paddingHorizontal: theme.spacing.xl,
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
    forgotPasswordRow: {
      alignSelf: 'flex-end',
      marginBottom: theme.spacing.lg,
    },
    forgotPasswordText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.primary,
      fontWeight: '600',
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
    guestRow: {
      alignItems: 'center',
      marginTop: theme.spacing.md,
    },
    guestLink: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      fontWeight: '600',
    },
  });
