// Index Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../src/theme';

export const createIndexScreenStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl,
    },
    header: {
      marginTop: theme.spacing.xl,
      alignItems: 'center',
    },
    badge: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      backgroundColor: theme.colors.primaryMuted,
      borderRadius: theme.radius.full,
      marginBottom: theme.spacing.md,
    },
    badgeText: {
      ...theme.typography.caption,
      color: theme.colors.primaryDark,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    title: {
      ...theme.typography.displayLarge,
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    tagline: {
      ...theme.typography.bodyLarge,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: theme.spacing.xs,
      paddingHorizontal: theme.spacing.base,
    },
    statusCard: {
      marginTop: theme.spacing.xl,
      padding: theme.spacing.base,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...theme.shadows.sm,
    },
    statusHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.xs,
    },
    statusTitle: {
      ...theme.typography.h3,
      color: theme.colors.textPrimary,
    },
    statusIndicatorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    statusDot: {
      width: 10,
      height: 10,
      borderRadius: theme.radius.full,
    },
    statusLabel: {
      ...theme.typography.caption,
      fontWeight: '600',
    },
    statusDetails: {
      ...theme.typography.bodySmall,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xxs,
    },
    featureList: {
      marginTop: theme.spacing.xl,
      gap: theme.spacing.md,
    },
    featureCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.base,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: theme.spacing.md,
    },
    featureIconContainer: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    featureIconText: {
      fontSize: 22,
    },
    featureTextContainer: {
      flex: 1,
    },
    featureTitle: {
      ...theme.typography.label,
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    featureDescription: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    actionsContainer: {
      marginTop: theme.spacing.xxl,
      gap: theme.spacing.md,
    },
  });
