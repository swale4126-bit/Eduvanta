// Profile Tab Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createProfileScreenStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl,
    },
    header: {
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.base,
    },
    screenTitle: {
      ...(theme.typography['h1'] as object),
      color: theme.colors.textPrimary,
    },

    // Avatar card
    avatarCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...(theme.shadows['sm'] as object),
    },
    avatarCircle: {
      width: 56,
      height: 56,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarEmoji: {
      fontSize: 28,
    },
    avatarName: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
    },
    avatarEmail: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    avatarBadge: {
      marginLeft: 'auto' as any,
      backgroundColor: theme.colors.accentMuted,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xxs,
      borderRadius: theme.radius.full,
    },
    avatarBadgeText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.accentDark,
      fontWeight: '700',
    },

    // Section group
    sectionLabel: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      fontWeight: '600',
      marginTop: theme.spacing.xl,
      marginBottom: theme.spacing.sm,
    },
    settingsGroup: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      overflow: 'hidden',
      ...(theme.shadows['sm'] as object),
    },
    settingsItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.md,
      gap: theme.spacing.md,
    },
    settingsDivider: {
      height: 1,
      backgroundColor: theme.colors.border,
      marginLeft: 60,
    },
    settingsIconContainer: {
      width: 36,
      height: 36,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    settingsIcon: {
      fontSize: 18,
    },
    settingsTextBlock: {
      flex: 1,
    },
    settingsTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    settingsValue: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    settingsChevron: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textMuted,
    },
    // Grade selector
    gradeGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      padding: theme.spacing.md,
    },
    gradeChip: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.radius.lg,
      borderWidth: 1.5,
    },
    gradeChipText: {
      ...(theme.typography['label'] as object),
      fontWeight: '700',
    },
    streamGrid: {
      flexDirection: 'row',
      gap: theme.spacing.md,
      padding: theme.spacing.md,
    },
    streamCard: {
      flex: 1,
      padding: theme.spacing.md,
      borderRadius: theme.radius.lg,
      borderWidth: 1.5,
      gap: theme.spacing.xs,
      alignItems: 'center',
    },
    streamIcon: {
      fontSize: 24,
    },
    streamTitle: {
      ...(theme.typography['caption'] as object),
      fontWeight: '700',
      textAlign: 'center',
    },
  });
