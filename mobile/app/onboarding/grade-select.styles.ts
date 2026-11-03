// Grade & Stream Selection Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createGradeSelectStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl,
    },
    header: {
      paddingTop: theme.spacing.xl,
      marginBottom: theme.spacing.xl,
    },
    stepBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xxs,
      backgroundColor: theme.colors.primaryMuted,
      borderRadius: theme.radius.full,
      marginBottom: theme.spacing.sm,
    },
    stepBadgeText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.primaryDark,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    title: {
      ...(theme.typography['h1'] as object),
      color: theme.colors.textPrimary,
    },
    subtitle: {
      ...(theme.typography['bodyLarge'] as object),
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },

    // Section Headers
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: theme.spacing.lg,
      marginBottom: theme.spacing.md,
    },
    sectionTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
    },
    sectionHint: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
    },

    // Grade Grid (2x2)
    gradeGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.md,
    },
    gradeCard: {
      width: '47%',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      borderWidth: 2,
      borderColor: theme.colors.border,
      gap: theme.spacing.xs,
      ...(theme.shadows['sm'] as object),
    },
    gradeCardSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primaryMuted,
    },
    gradeCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    gradeNumberBadge: {
      width: 38,
      height: 38,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    gradeNumberText: {
      fontSize: 18,
      fontWeight: '700',
    },
    radioCircle: {
      width: 20,
      height: 20,
      borderRadius: theme.radius.full,
      borderWidth: 2,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioCircleSelected: {
      borderColor: theme.colors.primary,
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
    },
    gradeCardTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '700',
      marginTop: theme.spacing.xs,
    },
    gradeCardDesc: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      lineHeight: 16,
    },

    // Stream Selection Container
    streamContainer: {
      marginTop: theme.spacing.xl,
      gap: theme.spacing.md,
    },
    streamCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      borderWidth: 2,
      borderColor: theme.colors.border,
      gap: theme.spacing.base,
      ...(theme.shadows['sm'] as object),
    },
    streamCardSelected: {
      borderColor: theme.colors.secondary,
      backgroundColor: theme.colors.secondaryMuted,
    },
    streamIconContainer: {
      width: 48,
      height: 48,
      borderRadius: theme.radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    streamIconText: {
      fontSize: 24,
    },
    streamTextContainer: {
      flex: 1,
    },
    streamTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
      fontSize: 16,
    },
    streamSubtitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },

    // Action button area
    actionSection: {
      marginTop: theme.spacing.xxl,
      gap: theme.spacing.md,
    },
    privacyNote: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      textAlign: 'center',
      lineHeight: 16,
    },
  });
