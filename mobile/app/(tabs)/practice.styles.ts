// Practice Tab Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createPracticeScreenStyles = (theme: Theme) =>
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
    screenSubtitle: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xxs,
    },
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
    // Mode cards
    modeCardsRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    modeCard: {
      flex: 1,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      gap: theme.spacing.sm,
      ...(theme.shadows['sm'] as object),
    },
    modeEmoji: {
      fontSize: 28,
    },
    modeTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textInverse,
      fontWeight: '700',
    },
    modeDescription: {
      ...(theme.typography['caption'] as object),
      color: 'rgba(255,255,255,0.8)',
    },
    // Stat cards row
    statsRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: theme.spacing.xxs,
    },
    statValue: {
      ...(theme.typography['h2'] as object),
      color: theme.colors.textPrimary,
    },
    statLabel: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    // Recent activity items
    recentItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.sm,
      gap: theme.spacing.md,
      ...(theme.shadows['sm'] as object),
    },
    recentIconContainer: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    recentIcon: {
      fontSize: 20,
    },
    recentInfo: {
      flex: 1,
    },
    recentTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    recentMeta: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    recentScore: {
      ...(theme.typography['label'] as object),
      fontWeight: '700',
    },
  });
